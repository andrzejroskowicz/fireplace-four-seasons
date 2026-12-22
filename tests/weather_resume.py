"""Exercise Weather.qml with a loopback server and a private D-Bus (PySide6 + KDE).
Run with python3 tests/weather_resume.py [plugin directory] or set NO_KDE=1
to test the clock fallback without the KDE QML module or dbus-daemon.
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6.QtCore import QUrl, QEvent
from PySide6.QtQuick import QQuickWindow
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

plugin = Path(sys.argv[1] if len(sys.argv)>1 else "pl.local.czteryporyroku").resolve()
kde = not os.getenv("NO_KDE")
hits = []
release = threading.Event()
response = "ok"


class WeatherHandler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        action = response
        hits.append(action)
        number = len(hits)
        if action == "hang":
            release.wait(25)
        stamp = int(time.time()) - (10000 if action == "old" else 0)
        data = dict(time=stamp, temperature_2m=number, weather_code=1, cloud_cover=28,
                    pressure_msl=1015, visibility=9000, snow_depth=0)
        self.send_response(503 if action == "error" else 200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(json.dumps(dict(current=data)).encode())
        except OSError:
            pass  # The test cancels a stale connection.


def wait(predicate, seconds=3):
    deadline = time.monotonic() + seconds
    while not predicate():
        app.processEvents()
        app.sendPostedEvents(None, QEvent.DeferredDelete)
        if time.monotonic() > deadline:
            raise AssertionError((hits, get("state"), get("failures"), get("lastRequest"), get("nextAttempt")))
        time.sleep(.01)


def tick(seconds=.2):
    end = time.monotonic() + seconds
    wait(lambda: time.monotonic() >= end)


def session_bus():
    # Keep both the login1 and ScreenSaver test services off the real buses.
    with tempfile.TemporaryDirectory() as tmp:
        conf = Path(tmp) / "bus.conf"
        conf.write_text("""<busconfig><type>session</type><listen>unix:tmpdir=%s</listen>
        <policy context="default"><allow user="*"/><allow own="*"/>
        <allow send_destination="*"/><allow receive_sender="*"/></policy></busconfig>""" % tmp)
        bus = subprocess.Popen([os.getenv("DBUS_DAEMON","dbus-daemon"),
            "--config-file="+str(conf), "--nofork", "--print-address=1"], stdout=subprocess.PIPE, text=True)
        try:
            address = bus.stdout.readline().strip()
            assert address.startswith("unix:")
            os.environ["DBUS_SESSION_BUS_ADDRESS"] = os.environ["DBUS_SYSTEM_BUS_ADDRESS"] = address
            run()
        finally:
            bus.terminate()
            bus.wait(timeout=5)


def run():
    global app, get, response
    app = QGuiApplication([])
    if kde:
        from PySide6.QtDBus import QDBusConnection, QDBusMessage
        bus = QDBusConnection.connectToBus(os.environ["DBUS_SESSION_BUS_ADDRESS"], "fixture")
        assert bus.registerService("org.freedesktop.ScreenSaver")
        assert bus.registerService("org.freedesktop.login1")

        def signal(sleep, value):
            event = ("/org/freedesktop/login1","org.freedesktop.login1.Manager","PrepareForSleep") if sleep else (
                "/ScreenSaver","org.freedesktop.ScreenSaver","ActiveChanged")
            msg = QDBusMessage.createSignal(*event)
            msg.setArguments([value])
            assert bus.send(msg)

    engine = QQmlApplicationEngine()
    path = plugin / "contents/ui/Weather.qml"
    code = path.read_text()
    assert code.count("Sky.endpoint(location)") == 1
    code = code.replace("Sky.endpoint(location)", '"http://127.0.0.1:%d/"' % server.server_port)
    engine.loadData(code.encode(), QUrl.fromLocalFile(str(path)))
    view = engine.rootObjects()[0]
    window = QQuickWindow()
    view.setParentItem(window.contentItem())
    get = view.property
    put = view.setProperty
    def age():
        put("lastRequest", time.time()*1000-65000)
    def live(n):
        wait(lambda: len(hits)==n and get("state")=="live" and get("reading").toVariant()["temperature_2m"] == n)
        assert get("reading").toVariant()["temperature_2m"] == n
        assert get("failures")==0 and 1799000 < get("nextAttempt")-time.time()*1000 <= 1800010

    put("animate", False)
    put("mode", 7)
    live(1)
    tick()
    age()
    if kde:
        signal(False, True)
        signal(True, True)
        tick()
        assert len(hits)==1
        signal(False, False)
        live(2)
        signal(True, False)
        tick()
        assert len(hits)==2
        age()
        signal(True, False)
    else:
        put("visible",False)
        put("visible",True)
        live(2)
        age()
        put("lastCheck",time.time()*1000-80000)
        view.refresh()
    live(3)
    print("PASS unlock, resume, duplicate suppression" if kde else "PASS fallback without KDE", flush=True)

    response="error"
    age()
    put("lastCheck", time.time()*1000-3600000)
    wait(lambda: get("state")=="offline", 7)
    assert len(hits)==4 and get("reading").toVariant()["temperature_2m"]==3
    assert 4000 < get("nextAttempt")-time.time()*1000 <= 5010
    response="ok"
    wait(lambda: get("state")=="live", 12)
    live(5)
    print("PASS network returns without changing settings", flush=True)

    response="hang"
    put("nextAttempt",0)
    view.refresh()
    wait(lambda: len(hits)==6)
    age()
    put("lastCheck",time.time()*1000-90000)
    response="ok"
    view.refresh()
    live(7)
    release.set()
    tick()
    live(7)
    print("PASS stalled request superseded and old response ignored", flush=True)

    response="old"
    for i,delay in enumerate([5,15,30,60,120,300,300]):
        put("nextAttempt",0)
        view.refresh()
        wait(lambda: len(hits)==8+i and get("state")=="offline" and get("nextAttempt")>0)
        assert delay*1000-1000 < get("nextAttempt")-time.time()*1000 <= delay*1000+10
    view.resumeWeather()
    remaining = get("nextAttempt")-time.time()*1000
    assert 4500 < remaining <= 5010, remaining
    put("lastGood",time.time()*1000-7400000)
    view.refresh()
    assert get("reading") is None
    response="ok"
    age()
    put("visible",False)
    view.resumeWeather()
    assert len(hits)==14
    put("visible",True)
    live(15)
    put("mode",0)
    tick(.6)
    live(15)
    put("mode",3)
    tick(.6)
    view.resumeWeather()
    if kde:
        signal(False,False)
    tick()
    assert len(hits)==15 and get("reading") is None
    put("coordinates","invalid")
    put("mode",7)
    tick(.6)
    view.resumeWeather()
    assert len(hits)==15 and get("state")=="invalid"
    print("PASS stale data, backoff, visibility, time-only changes, disabled weather, invalid site", flush=True)


with ThreadingHTTPServer(("127.0.0.1",0),WeatherHandler) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        session_bus() if kde else run()
    finally:
        release.set()
        server.shutdown()
