import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Controls from '../../Controls/Controls';
import { isMenuEnableService } from '../../../services/isMenuEnableService';
import { WEEKEND_LOCK_OFF_FLAG } from '../../../services/weekendLock';
import React, { useEffect } from 'react';
import { makeStyles } from '@mui/styles';
import { useState } from 'react';
const useStyles = makeStyles(() => ({
  gridTag: {
    marginTop: '15px!important',
    marginRight: '15px!important',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    flexDirection: 'column!important',
  },
  marginTop: {
    marginTop: '10px!important',
  },
}));

export const Menu = () => {
  const classes = useStyles();
  const [menus, setMenus] = useState([]);
  const [isWeekend, setIsWeekend] = useState(null);
  const [isPesach, setIsPesach] = useState(null);
  const [isTishray, setIsTishray] = useState(null);
  const [isMessageHomePage, setIsMessageHomePage] = useState(null);
  const [isWithCloseBtn, setIsWithCloseBtn] = useState(null);
  const [isWeekendLockOff, setIsWeekendLockOff] = useState(null);

  const getAllMenus = async () => {
    const menusDb = await isMenuEnableService.getAllMenus();
    setMenus(menusDb);
  };

  useEffect(() => {
    getAllMenus();
  }, []);

  const changeMenu = (menu) => {
    if (menu.name === 'weekend') {
      setIsWeekend(menu.value);
    } else if (menu.name === 'pesach') {
      setIsPesach(menu.value);
    } else if (menu.name === 'tishray') {
      setIsTishray(menu.value);
    } else if (menu.name === 'message_home_page') {
      setIsMessageHomePage(menu.value);
    } else if (menu.name === 'withCloseBtn') {
      setIsWithCloseBtn(menu.value);
    } else if (menu.name === WEEKEND_LOCK_OFF_FLAG) {
      setIsWeekendLockOff(menu.value);
    }
  };
  const updateMenu = async () => {
    if (typeof isWeekend === 'boolean') {
      await isMenuEnableService.setMenuEnable({
        menuType: 'weekend',
        enable: isWeekend,
      });
    }
    if (typeof isPesach === 'boolean') {
      await isMenuEnableService.setMenuEnable({
        menuType: 'pesach',
        enable: isPesach,
      });
    }
    if (typeof isTishray === 'boolean') {
      await isMenuEnableService.setMenuEnable({
        menuType: 'tishray',
        enable: isTishray,
      });
    }
    if (typeof isMessageHomePage === 'boolean') {
      await isMenuEnableService.setMenuEnable({
        menuType: 'message_home_page',
        enable: isMessageHomePage,
      });
    }
    if (typeof isWithCloseBtn === 'boolean') {
      await isMenuEnableService.setMenuEnable({
        menuType: 'withCloseBtn',
        enable: isWithCloseBtn,
      });
    }
    if (typeof isWeekendLockOff === 'boolean') {
      await isMenuEnableService.setMenuEnable({
        menuType: WEEKEND_LOCK_OFF_FLAG,
        enable: isWeekendLockOff,
      });
    }
  };

  return (
    <Grid>
      {menus.length > 0 && (
        <Grid className={classes.gridTag}>
          <Typography variant="h5">עדכון תפריט והודעות</Typography>
          <br />
          <Typography>הסבר:</Typography>
          <br />
          <Typography>tishray - הפעלת תפריט חגי תשרי</Typography>
          <Typography>pesach - הפעלת תפריט פסח</Typography>
          <Typography>weekend - הפעלת תפריט סוף שבוע</Typography>
          <Typography>
            message_home_page - הפעלת הודעה נעילת אתר חגי תשרי
          </Typography>
          <Typography>
            ביטול נעילת סוף שבוע - כשמסומן, האתר לא ננעל להזמנות בין חמישי 18:00
            לראשון 05:00, עד שמבטלים את הסימון
          </Typography>
          <br />
          <div>
            <Controls.Checkbox
              name={WEEKEND_LOCK_OFF_FLAG}
              value={menus.some(
                (menu) => menu.menuType === WEEKEND_LOCK_OFF_FLAG && menu.enable
              )}
              label="ביטול נעילת סוף שבוע"
              onChange={(event) => changeMenu(event.target)}
            ></Controls.Checkbox>
          </div>
          {menus
            .filter((menu) => menu.menuType !== WEEKEND_LOCK_OFF_FLAG)
            .map((menu) => {
              return (
                <div key={menu.id}>
                  <Controls.Checkbox
                    name={menu.menuType}
                    value={!!menu.enable}
                    label={menu.menuType}
                    onChange={(event) => changeMenu(event.target)}
                  ></Controls.Checkbox>
                </div>
              );
            })}
          <Controls.Button
            text={'עדכן'}
            onClick={() => updateMenu()}
          ></Controls.Button>
        </Grid>
      )}
    </Grid>
  );
};
