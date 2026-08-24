local K = KeystoneCommandBridge

function K.CreateUI()
  if K.frame then
    return
  end
  local f = CreateFrame("Frame", "KeystoneCommandBridgeFrame", UIParent, "BackdropTemplate")
  f:SetSize(360, 420)
  f:SetPoint("CENTER")
  f:SetMovable(true)
  f:EnableMouse(true)
  f:RegisterForDrag("LeftButton")
  f:SetScript("OnDragStart", f.StartMoving)
  f:SetScript("OnDragStop", f.StopMovingOrSizing)
  f:SetBackdrop({
    bgFile = "Interface\\DialogFrame\\UI-DialogBox-Background",
    edgeFile = "Interface\\DialogFrame\\UI-DialogBox-Border",
    tile = true,
    tileSize = 32,
    edgeSize = 16,
    insets = { left = 4, right = 4, top = 4, bottom = 4 },
  })
  f:Hide()

  local title = f:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
  title:SetPoint("TOP", 0, -14)
  title:SetText("Keystone Command")

  local nextThree = f:CreateFontString(nil, "OVERLAY", "GameFontHighlight")
  nextThree:SetPoint("TOPLEFT", 16, -44)
  nextThree:SetWidth(328)
  nextThree:SetJustifyH("LEFT")
  nextThree:SetText("Next three actions appear after you import a web plan.")

  local box = CreateFrame("EditBox", "KeystoneCommandBridgeEditBox", f, "InputBoxTemplate")
  box:SetAutoFocus(false)
  box:SetMultiLine(true)
  box:SetSize(320, 140)
  box:SetPoint("TOPLEFT", 20, -160)
  box:SetMaxLetters(4000)

  local exportBtn = CreateFrame("Button", nil, f, "UIPanelButtonTemplate")
  exportBtn:SetSize(140, 24)
  exportBtn:SetPoint("BOTTOMLEFT", 16, 16)
  exportBtn:SetText("Export")
  exportBtn:SetScript("OnClick", function()
    box:SetText(K.ExportJSON())
  end)

  local importBtn = CreateFrame("Button", nil, f, "UIPanelButtonTemplate")
  importBtn:SetSize(140, 24)
  importBtn:SetPoint("BOTTOMRIGHT", -16, 16)
  importBtn:SetText("Import plan")
  importBtn:SetScript("OnClick", function()
    local ok, msg = K.ImportPayload(box:GetText())
    nextThree:SetText(msg)
    if ok then
      -- Player-controlled only. No C_LFGList search, apply, invite, or accept.
    end
  end)

  local close = CreateFrame("Button", nil, f, "UIPanelCloseButton")
  close:SetPoint("TOPRIGHT", -4, -4)

  K.frame = f
  K.status = nextThree
  K.box = box
end

function K.ToggleUI()
  if not K.frame then
    K.CreateUI()
  end
  if K.frame:IsShown() then
    K.frame:Hide()
  else
    K.frame:Show()
  end
end
