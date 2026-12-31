#!/usr/bin/env python3
"""Start Undirect's Xcode Cloud "Release" workflow on main and follow it.

    python3 Support/AppStore/cloud_build.py          # start a run on origin/main, follow it, hand it to testers
    python3 Support/AppStore/cloud_build.py watch N  # follow run N to the end, then hand it to testers
    python3 Support/AppStore/cloud_build.py testers N  # hand build N to testers, as after ./deploy.sh build, binary and mas

The workflow archives iOS and macOS for App Store Connect; the builds land there
as Xcode Cloud uploads them, numbered by the run. Push first: the run builds
what is pushed to GitLab (origin), not this checkout.

A build Xcode Cloud uploads reaches no TestFlight group by itself, even one set
to see all builds, so a finished run's builds are added to every internal group
here; a release that stops at "uploaded" leaves the owner nothing to install.
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
import asc_api

WORKFLOW = "A1A64AAC-4894-4372-97BA-6F3899F8C497"
PRODUCT = "076b68e1-a739-4a49-a88e-4ab134c24e0e"
MAIN_REF = "602b1638-ce24-4bd4-ac3a-b2affa53d801"  # main on gitlab.com/matsuokengo/undirect, the primary repository since 7 Dec 2026


def start():
    repo = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
    if subprocess.run(["bun", os.path.expanduser("~/.claude/scripts/swift-thread-closures.ts"), repo]).returncode:
        sys.exit("not started: a callback Apple calls off the main thread is a plain closure (swift.md)")
    run = asc_api.call("POST", "/v1/ciBuildRuns", {"data": {"type": "ciBuildRuns", "relationships": {
        "workflow": {"data": {"type": "ciWorkflows", "id": WORKFLOW}},
        "sourceBranchOrTag": {"data": {"type": "scmGitReferences", "id": MAIN_REF}}}}})["data"]
    print(f"run {run['attributes']['number']} {run['id']} {run['attributes']['executionProgress']}")
    return run["id"]


def run_id(number):
    runs = asc_api.call("GET", f"/v1/ciProducts/{PRODUCT}/buildRuns?limit=20")["data"]
    return next(r["id"] for r in runs if r["attributes"]["number"] == number)


def wait(*command):
    """Run one of asc's own waits to its end and return what it printed; a failed run or build ends this script."""
    done = subprocess.run(["asc", *command], stdout=subprocess.PIPE, text=True)
    if done.returncode:
        sys.exit(done.returncode)
    return json.loads(done.stdout)


def watch(run):
    to_testers(wait("xcode-cloud", "status", "--run-id", run, "--wait", "--timeout", "3h")["buildNumber"])


def to_testers(number):
    """Wait until both platforms' builds of this run are processed, then add them to every internal group."""
    app = asc_api.call("GET", f"/v1/ciProducts/{PRODUCT}/app")["data"]["id"]
    builds = [wait("builds", "wait", "--app", app, "--build-number", str(number), "--platform", platform, "--timeout", "1h",
                   "--fail-on-invalid")["buildId"] for platform in ("IOS", "MAC_OS")]
    groups = [g for g in asc_api.call("GET", f"/v1/apps/{app}/betaGroups")["data"] if g["attributes"]["isInternalGroup"]]
    for g in groups:
        # A build uploaded from this Mac reaches a group that sees all builds by itself, and Apple refuses adding it there.
        if g["attributes"].get("hasAccessToAllBuilds") and all(asc_api.call("GET", f"/v1/builds/{b}/buildBetaDetail")["data"]["attributes"]["internalBuildState"] == "IN_BETA_TESTING" for b in builds):
            print(f"build {number} ({len(builds)} platforms) is in TestFlight group {g['attributes']['name']}, which sees all builds", flush=True)
            continue
        asc_api.call("POST", f"/v1/betaGroups/{g['id']}/relationships/builds",
                     {"data": [{"type": "builds", "id": b} for b in builds]})
        print(f"build {number} ({len(builds)} platforms) added to TestFlight group {g['attributes']['name']}", flush=True)


if __name__ == "__main__":
    if sys.argv[1:2] == ["watch"]:
        watch(run_id(int(sys.argv[2])))
    elif sys.argv[1:2] == ["testers"]:
        to_testers(int(sys.argv[2]))
    else:
        watch(start())
