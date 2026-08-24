local ADDON = "KeystoneCommandBridge"
KeystoneCommandBridge = KeystoneCommandBridge or {}
local K = KeystoneCommandBridge
K.schemaVersion = 1

local defaults = {
  schemaVersion = 1,
  lastExport = nil,
  lastImport = nil,
  lastSync = nil,
}

local function migrate(db)
  if type(db) ~= "table" then
    return { schemaVersion = 1 }
  end
  if (db.schemaVersion or 0) < 1 then
    db.schemaVersion = 1
  end
  return db
end

local frame = CreateFrame("Frame")
frame:RegisterEvent("ADDON_LOADED")
frame:RegisterEvent("PLAYER_LOGIN")
frame:SetScript("OnEvent", function(_, event, name)
  if event == "ADDON_LOADED" and name == ADDON then
    KeystoneCommandBridgeDB = migrate(KeystoneCommandBridgeDB or defaults)
  elseif event == "PLAYER_LOGIN" then
    if K.CreateUI then
      K.CreateUI()
    end
  end
end)

SLASH_KEYSTONECOMMANDBRIDGE1 = "/kcmd"
SlashCmdList.KEYSTONECOMMANDBRIDGE = function()
  if K.ToggleUI then
    K.ToggleUI()
  end
end
