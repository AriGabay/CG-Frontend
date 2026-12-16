import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker as DatePickerMui } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider, PickersDay } from '@mui/x-date-pickers';
import TextField from '@mui/material/TextField';
import FormHelperText from '@mui/material/FormHelperText';
import { heIL } from '@mui/x-date-pickers/locales';
import he from 'date-fns/locale/he';
import { makeStyles } from '@mui/styles';
import { useOrderDateExceptions } from '../../hooks/useOrderDateExceptions';
import { isOrderableDate } from '../../services/orderDatesService';

const useStyles = makeStyles({
  '.Mui-selected': {
    backgroundColor: 'red !important',
  },

  focusedCell: {
    backgroundColor: 'red !important',
  },
});

export default function DatePicker(props) {
  let { name, label, value, onChange, required = false, error } = props;
  const [isOpen, setIsOpen] = useState(false);
  const classes = useStyles();
  // Which dates are orderable is no longer "every Friday": the admin can close
  // a single Friday or open a single other day. Until this loads the plain
  // Fridays-only rule applies, which is what the exceptions default to.
  const { exceptions } = useOrderDateExceptions();
  const convertToDefEventPara = (name, value) => ({
    target: { name, value },
  });

  const dateToStr = (date) => String(date).slice(0, 16);

  const daysPreview = ({ day, outsideCurrentMonth, ...other }) => {
    const isSelected = isOrderableDate(day, exceptions);
    return (
      <PickersDay
        {...other}
        selected={isSelected}
        focusRipple={true}
        outsideCurrentMonth={outsideCurrentMonth}
        day={day}
      />
    );
  };

  return (
    // Mouse-only shortcut: a click anywhere on the field opens the calendar.
    // Keyboard and screen-reader users open it from MUI's own labelled button,
    // so the wrapper stays out of the tab order and the accessibility tree.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      style={{ width: 'auto', maxWidth: '250px' }}
      onClick={() => setIsOpen(true)}
    >
      <LocalizationProvider
        dateAdapter={AdapterDateFns}
        adapterLocale={he}
        localeText={
          heIL.components.MuiLocalizationProvider.defaultProps.localeText
        }
      >
        <DatePickerMui
          className={classes.root}
          variant="inline"
          role="dialog"
          aria-labelledby={label}
          aria-describedby={label}
          disablePast={true}
          inputVariant="outlined"
          label={label}
          style={{ width: '200px' }}
          DialogProps={{ className: 'mui-datepicker' }}
          inputFormat="dd/MM/yyyy"
          name={name}
          // Controlled by the parent on purpose: the checkout form corrects the
          // default pickup date once the admin's exceptions load, and a value
          // captured at mount would keep showing a Friday that is now closed.
          value={value}
          required={required}
          slotProps={{
            textField: {
              readOnly: true,
              InputLabelProps: { style: { fontWeight: 700, color: 'black' } },
            },
          }}
          slots={{
            day: daysPreview,
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              aria-label="בחר תאריך"
              onKeyDown={(e) => e.preventDefault()}
              onClick={() => setIsOpen(!isOpen)}
              inputProps={{ ...params.inputProps }}
              style={{ cursor: 'pointer' }}
            />
          )}
          onClose={() => setIsOpen(false)}
          onChange={(day) => {
            setIsOpen(false);
            onChange(convertToDefEventPara(name, dateToStr(day)));
          }}
          shouldDisableDate={(date) => !isOrderableDate(date, exceptions)}
          open={isOpen}
        />
        {error?.pickUpDate && (
          <FormHelperText>{error.pickUpDate}</FormHelperText>
        )}
      </LocalizationProvider>
    </div>
  );
}
DatePicker.propTypes = {
  onChange: PropTypes.func.isRequired,
};
