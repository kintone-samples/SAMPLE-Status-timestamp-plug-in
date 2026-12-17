/*
MIT License
Copyright (c) 2026 Cybozu
https://github.com/kintone-samples/SAMPLE-Status-timestamp-plug-in/blob/master/LICENSE
*/
((PLUGIN_ID) => {
  'use strict';
  const CONF = kintone.plugin.app.getConfig(PLUGIN_ID);
  const appId = kintone.app.getId();
  const addOption = (select, value, text) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
  };
  // Retrieve Date / Datetime fields, then set the drop-down
  const setDateDropDown = async () => {
    const dateDropDown = document.getElementById('select-date-field');
    const [fields, layout] = await Promise.all([
      kintone.app.getFormFields(),
      kintone.app.getFormLayout()
    ]);
    const addFields = (layoutItems) => {
      for (const item of layoutItems) {
        switch (item.type) {
          case 'ROW':
            for (const layoutField of item.fields) {
              const field = fields[layoutField.code];
              if (
                field &&
                (field.type === 'DATE' || field.type === 'DATETIME') &&
                typeof field.lookup === 'undefined'
              ) {
                addOption(dateDropDown, `${field.code},${field.type}`, field.label);
              }
            }
            break;
          case 'GROUP':
            // Fields inside a Group are still top-level record fields
            addFields(item.layout);
            break;
          default:
            break;
        }
      }
    };
    addFields(layout);
    if (CONF.date) {
      dateDropDown.value = `${CONF.date},${CONF.fieldType}`;
    }
  };
  // Retrieve Statuses, then set the drop-down
  const setStatusDropDown = async () => {
    const statusDropDown = document.getElementById('select-status');
    const resp = await kintone.api(
      kintone.api.url('/k/v1/preview/app/status.json', true),
      'GET',
      {app: appId}
    );
    if (!resp.enable) {
      alert('Please enable Process Management to use this plug-in.');
      window.location.href = `/k/admin/app/status?app=${appId}`;
      return;
    }
    const statuses = [];
    for (const action of resp.actions) {
      const status = action.to;
      if (!statuses.includes(status)) {
        statuses.push(status);
        addOption(statusDropDown, status, status);
      }
    }
    if (CONF.status) {
      statusDropDown.value = CONF.status;
    }
  };
  const init = async () => {
    const form = document.querySelector('.js-submit-settings');
    const cancelButton = document.querySelector('.js-cancel-button');
    const dateDropDown = document.getElementById('select-date-field');
    const statusDropDown = document.getElementById('select-status');
    try {
      await Promise.all([setDateDropDown(), setStatusDropDown()]);
    } catch (error) {
      console.error(error);
      alert('Failed to retrieve the field or Status information.');
      return;
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const [date, fieldType] = dateDropDown.value.split(',');
      kintone.plugin.app.setConfig(
        {date, fieldType, status: statusDropDown.value},
        () => {
          alert('The plug-in settings have been saved. Please update the app!');
          window.location.href = `/k/admin/app/flow?app=${appId}`;
        }
      );
    });
    cancelButton.addEventListener('click', () => {
      window.location.href = `/k/admin/app/${appId}/plugin/`;
    });
  };
  init();
})(kintone.$PLUGIN_ID);