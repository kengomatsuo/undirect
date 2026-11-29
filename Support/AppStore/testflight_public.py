"""Opens a public TestFlight link for one app build and sends it to Beta App Review.

Dry run by default; `--go` does it. Copies the review contact from the app's latest
App Store review detail, writes the beta description and What to Test, creates an
external group "Public" with a capped public link, adds the build, submits it.
Usage: python3 testflight_public.py <app_id> <build_id> <description_file> <what_to_test_file> [--limit N] [--go]
"""
import sys, asc_api

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    go = "--go" in sys.argv
    limit = int(sys.argv[sys.argv.index("--limit") + 1]) if "--limit" in sys.argv else 1000
    if "--limit" in sys.argv: args.remove(str(limit))
    app, build, desc_f, wtt_f = args
    desc, wtt = open(desc_f).read().strip(), open(wtt_f).read().strip()

    v = asc_api.call("GET", f"/v1/apps/{app}/appStoreVersions?limit=1&include=appStoreReviewDetail")
    rd = next(i["attributes"] for i in v.get("included", []) if i["type"] == "appStoreReviewDetails")
    contact = {k: rd[k] for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail")}
    plan = [f"beta review contact <- App Store review contact ({contact['contactFirstName']})",
            f"beta description en-US ({len(desc)} chars), feedback email {contact['contactEmail']}",
            f"external group 'Public', public link on, limit {limit}",
            f"add build {build}, What to Test ({len(wtt)} chars), submit to Beta App Review"]
    print("\n".join(plan))
    if not go:
        print("dry run: nothing changed"); return

    brd = asc_api.call("GET", f"/v1/apps/{app}/betaAppReviewDetail")["data"]["id"]
    asc_api.call("PATCH", f"/v1/betaAppReviewDetails/{brd}", {"data": {"type": "betaAppReviewDetails", "id": brd,
                 "attributes": {**contact, "demoAccountRequired": False}}})
    asc_api.call("POST", "/v1/betaAppLocalizations", {"data": {"type": "betaAppLocalizations",
                 "attributes": {"locale": "en-US", "description": desc, "feedbackEmail": contact["contactEmail"]},
                 "relationships": {"app": {"data": {"type": "apps", "id": app}}}}})
    g = asc_api.call("POST", "/v1/betaGroups", {"data": {"type": "betaGroups",
                     "attributes": {"name": "Public", "publicLinkEnabled": True, "publicLinkLimitEnabled": True,
                                    "publicLinkLimit": limit, "feedbackEnabled": True},
                     "relationships": {"app": {"data": {"type": "apps", "id": app}}}}})["data"]
    asc_api.call("POST", f"/v1/betaGroups/{g['id']}/relationships/builds", {"data": [{"type": "builds", "id": build}]})
    asc_api.call("POST", "/v1/betaBuildLocalizations", {"data": {"type": "betaBuildLocalizations",
                 "attributes": {"locale": "en-US", "whatsNew": wtt},
                 "relationships": {"build": {"data": {"type": "builds", "id": build}}}}})
    asc_api.call("POST", "/v1/betaAppReviewSubmissions", {"data": {"type": "betaAppReviewSubmissions",
                 "relationships": {"build": {"data": {"type": "builds", "id": build}}}}})
    g = asc_api.call("GET", f"/v1/betaGroups/{g['id']}")["data"]["attributes"]
    print("public link:", g.get("publicLink"))

if __name__ == "__main__":
    main()
