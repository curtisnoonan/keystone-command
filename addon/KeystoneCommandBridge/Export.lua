local K = KeystoneCommandBridge

local function safeItemLink(bag, slot)
  if not C_Container or not C_Container.GetContainerItemLink then
    return nil, "NOT AVAILABLE THROUGH CURRENT CLIENT API"
  end
  return C_Container.GetContainerItemLink(bag, slot)
end

function K.BuildExport()
  local out = {
    schemaVersion = K.schemaVersion,
    generatedAt = date("!%Y-%m-%dT%H:%M:%SZ"),
    character = UnitName("player"),
    realm = GetRealmName(),
    spec = GetSpecialization and GetSpecialization(),
    equipped = {},
    bags = {},
    currencies = {},
    keystone = "NOT AVAILABLE THROUGH CURRENT CLIENT API",
    vault = "NOT AVAILABLE THROUGH CURRENT CLIENT API",
    lockouts = {},
    notes = "Feature-detected export. Secret/protected values are not read.",
  }

  for slot = 1, 19 do
    local link = GetInventoryItemLink("player", slot)
    if link then
      table.insert(out.equipped, { slot = slot, link = link })
    end
  end

  if C_Container and C_Container.GetContainerNumSlots then
    for bag = 0, 4 do
      local slots = C_Container.GetContainerNumSlots(bag) or 0
      for slot = 1, slots do
        local link = safeItemLink(bag, slot)
        if link then
          table.insert(out.bags, { bag = bag, slot = slot, link = link })
        end
      end
    end
  end

  if GetNumSavedInstances then
    for i = 1, GetNumSavedInstances() do
      local name, _, reset, difficulty = GetSavedInstanceInfo(i)
      table.insert(out.lockouts, { name = name, reset = reset, difficulty = difficulty })
    end
  end

  return out
end

function K.ExportJSON()
  -- Minimal encoder for the addon payload. No executable content.
  local data = K.BuildExport()
  if KeystoneCommandBridgeDB then
    KeystoneCommandBridgeDB.lastExport = time()
    KeystoneCommandBridgeDB.lastSync = time()
  end
  return K.Encode(data)
end

function K.Encode(value)
  local t = type(value)
  if t == "nil" then
    return "null"
  elseif t == "number" or t == "boolean" then
    return tostring(value)
  elseif t == "string" then
    return '"' .. value:gsub("\\", "\\\\"):gsub('"', '\\"') .. '"'
  elseif t == "table" then
    local isArray = value[1] ~= nil
    local parts = {}
    if isArray then
      for i = 1, #value do
        parts[#parts + 1] = K.Encode(value[i])
      end
      return "[" .. table.concat(parts, ",") .. "]"
    end
    for k, v in pairs(value) do
      parts[#parts + 1] = K.Encode(tostring(k)) .. ":" .. K.Encode(v)
    end
    return "{" .. table.concat(parts, ",") .. "}"
  end
  return "null"
end
