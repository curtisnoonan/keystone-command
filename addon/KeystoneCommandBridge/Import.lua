local K = KeystoneCommandBridge

local MAX_LEN = 4000

function K.ImportPayload(raw)
  if type(raw) ~= "string" or raw == "" then
    return false, "Empty payload"
  end
  if #raw > MAX_LEN then
    return false, "Payload exceeds length limit"
  end
  if raw:find("function%s*%(") or raw:lower():find("loadstring") or raw:lower():find("runscript") then
    return false, "Executable Lua rejected"
  end
  -- Never deserialize into functions. Store the raw string only after a shape check.
  if not raw:find("schemaVersion") then
    return false, "Malformed payload"
  end
  if KeystoneCommandBridgeDB then
    KeystoneCommandBridgeDB.lastImport = time()
    KeystoneCommandBridgeDB.lastPlan = raw
  end
  return true, "Plan stored. This addon does not execute imported text."
end
