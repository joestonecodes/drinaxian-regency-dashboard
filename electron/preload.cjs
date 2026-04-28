const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("drinaxDesktop", {
  platform: process.platform,
});
