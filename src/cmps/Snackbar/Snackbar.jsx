/* eslint-disable jsx-a11y/no-autofocus */
import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { eventBus } from '../../services/event-bus';
import { useEffect, useRef, useState } from 'react';
import { VisuallyHidden } from '@reach/visually-hidden';
import { IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export default function SimpleSnackbar() {
  const [msg, setMsg] = useState(null);
  const [open, setOpen] = useState(false);
  const [severity, setSeverity] = useState('success');
  const [announced, setAnnounced] = useState('');
  const announceTimer = useRef(null);

  useEffect(() => () => clearTimeout(announceTimer.current), []);

  // Persistent live region: clear first so a repeated message is re-announced.
  const announce = (message) => {
    clearTimeout(announceTimer.current);
    setAnnounced('');
    announceTimer.current = setTimeout(() => setAnnounced(message || ''), 50);
  };

  const handleOpen = () => {
    setOpen(true);

    setTimeout(() => {
      handleClose(null, 'clickaway');
    }, 3000);
  };

  const handleClose = (__, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setOpen(false);
    clearTimeout(announceTimer.current);
    setAnnounced('');
  };

  const show = (message, sev) => {
    setMsg(message);
    setSeverity(sev);
    handleOpen();
    announce(message);
  };

  useEffect(() => {
    eventBus.on('addProductToCart', (data) => show(data.message, 'success'));
    eventBus.on('success', (data) => show(data.message, 'success'));
    eventBus.on('removeProductToCart', (data) => show(data.message, 'success'));
    // כישלון בשליחת ההזמנה/המייל חייב להיראות כשגיאה, לא כהצלחה ירוקה.
    eventBus.on('checkOutOrder', (data) =>
      show(data.message, data.severity || 'success')
    );
    eventBus.on('addProduct', (data) => show(data.message, 'success'));
    eventBus.on('updateProduct', (data) => show(data.message, 'success'));
    eventBus.on('orderUntilTen', (data) => show(data.message, 'error'));
    eventBus.on('error', (data) => show(data.message, 'error'));
    return () => {
      eventBus.remove('addProductToCart', () => {
        setMsg(null);
        handleClose(null, 'clickaway');
        setSeverity('success');
      });
      eventBus.remove('addProduct', () => {
        setMsg(null);
        handleClose(null, 'clickaway');
        setSeverity('success');
      });
      eventBus.remove('updateProduct', () => {
        setMsg(null);
        handleClose(null, 'clickaway');
        setSeverity('success');
      });
      eventBus.remove('checkOutOrder', () => {
        setMsg(null);
        handleClose(null, 'clickaway');
        setSeverity('success');
      });
      eventBus.remove('removeProductToCart', () => {
        setMsg(null);
        handleClose(null, 'clickaway');
        setSeverity('success');
      });
      eventBus.remove('orderUntilTen', () => {
        setMsg(null);
        handleClose(null, 'clickaway');
        setSeverity('error');
      });
    };
  }, []);

  const action1 = (
    <React.Fragment>
      <IconButton
        size="small"
        aria-label="סגירת ההודעה"
        color="inherit"
        onClick={handleClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </React.Fragment>
  );

  return (
    <>
      <VisuallyHidden role="alert">{announced}</VisuallyHidden>
      <Snackbar
        role="presentation"
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        open={open}
        // 2 שניות לא מספיקות כדי לקרוא הודעת שגיאה ולרשום מספר טלפון.
        autoHideDuration={severity === 'error' ? 20000 : 2000}
        onClose={handleClose}
      >
        <Alert tabIndex={0} action={action1} role="none" severity={severity}>
          <span>{msg}</span>
        </Alert>
      </Snackbar>
    </>
  );
}
