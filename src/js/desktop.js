/*
MIT License
Copyright (c) 2026 Cybozu
https://github.com/kintone-samples/SAMPLE-Status-timestamp-plug-in/blob/master/LICENSE
*/
((PLUGIN_ID) => {
  'use strict';
  // Get plug-in configuration settings
  const CONFIG = kintone.plugin.app.getConfig(PLUGIN_ID);
  if (!CONFIG) {
    return;
  }
  const TIMESTAMP_FIELD = CONFIG.date; // Field code of Date or Datetime field
  const FIELD_TYPE = CONFIG.fieldType; // Field type of Date or Datetime field
  const STATUS_NAME = CONFIG.status; // Name of status
  // When the process management status changes
  kintone.events.on(['app.record.detail.process.proceed'], (event) => {
    const now = new Date();
    const timestamp = now.toISOString();
    const currentdate =
      `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const status = event.nextStatus.value;
    const dateFieldSetting = event.record[TIMESTAMP_FIELD];
    if (!TIMESTAMP_FIELD) {
      alert(
        'Status Timestamp Plug-in Warning:\nThe datetime field is not defined in the plug-in settings.'
      );
    } else if (status === STATUS_NAME) {
      if (FIELD_TYPE === 'DATETIME') {
        dateFieldSetting.value = timestamp;
      } else if (FIELD_TYPE === 'DATE') {
        dateFieldSetting.value = currentdate;
      }
    }
    return event;
  });
})(kintone.$PLUGIN_ID);