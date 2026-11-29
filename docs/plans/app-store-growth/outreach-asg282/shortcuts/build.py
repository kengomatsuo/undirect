"""Writes Cutling's RoutineHub Shortcuts as unsigned .shortcut plists; sign with `shortcuts sign`."""
import plistlib, uuid, pathlib

HERE = pathlib.Path(__file__).parent
APP = {"BundleIdentifier": "com.matsuokengo.Cutling", "Name": "Cutling", "TeamIdentifier": "PM3K35YS39"}

def u(): return str(uuid.uuid4()).upper()

def token(out_uuid, name):
    return {"Value": {"attachmentsByRange": {"{0, 1}": {"OutputName": name, "OutputUUID": out_uuid, "Type": "ActionOutput"}},
                      "string": "￼"}, "WFSerializationType": "WFTextTokenString"}

def attach(out_uuid, name):
    return {"Value": {"OutputName": name, "OutputUUID": out_uuid, "Type": "ActionOutput"},
            "WFSerializationType": "WFTextTokenAttachment"}

def intent(ident, params):
    return {"WFWorkflowActionIdentifier": f"com.matsuokengo.Cutling.{ident}",
            "WFWorkflowActionParameters": {"AppIntentDescriptor": {**APP, "AppIntentIdentifier": ident}, "UUID": u(), **params}}

def shortcut(actions, color, glyph, inputs=None):
    return {"WFWorkflowActions": actions, "WFWorkflowClientVersion": "2607.0.5",
            "WFWorkflowMinimumClientVersion": 900, "WFWorkflowMinimumClientVersionString": "900",
            "WFWorkflowIcon": {"WFWorkflowIconStartColor": color, "WFWorkflowIconGlyphNumber": glyph},
            "WFWorkflowImportQuestions": [], "WFWorkflowInputContentItemClasses": inputs or [],
            "WFWorkflowTypes": ["ActionExtension"] if inputs else [], "WFWorkflowOutputContentItemClasses": [],
            "WFQuickActionSurfaces": [], "WFWorkflowHasShortcutInputVariables": bool(inputs)}

# 1. Keep What I Copied: clipboard -> Cutling, so it waits on the keyboard.
clip = u()
keep = shortcut([
    {"WFWorkflowActionIdentifier": "is.workflow.actions.getclipboard", "WFWorkflowActionParameters": {"UUID": clip}},
    intent("SaveTextToCutlingIntent", {"text": token(clip, "Clipboard")}),
], 4282601983, 59446)

# 2. Screenshot to Keyboard: take a screenshot -> save as an image cutling (QR codes, tickets, a map).
shot = u()
screen = shortcut([
    {"WFWorkflowActionIdentifier": "is.workflow.actions.takescreenshot", "WFWorkflowActionParameters": {"UUID": shot}},
    intent("SaveImageToCutlingIntent", {"image": attach(shot, "Screenshot")}),
], 463140863, 59511)

# 3. Copy My Latest Cutling: newest cutling -> clipboard, for apps where a keyboard can't go.
lat = u()
latest = shortcut([
    intent("GetLatestCutlingTextIntent", {}),
    {"WFWorkflowActionIdentifier": "is.workflow.actions.setclipboard",
     "WFWorkflowActionParameters": {"WFInput": attach(lat, "Latest Cutling"), "UUID": u()}},
], 4251333119, 59783)
latest["WFWorkflowActions"][0]["WFWorkflowActionParameters"]["UUID"] = lat

for name, sc in [("Keep What I Copied", keep), ("Screenshot to Keyboard", screen), ("Copy My Latest Cutling", latest)]:
    (HERE / f"{name}.unsigned.shortcut").write_bytes(plistlib.dumps(sc, fmt=plistlib.FMT_BINARY))
    print(name)
