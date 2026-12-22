from pathlib import Path
import itertools, re, sys, json, os
from xml.etree import ElementTree as ET
from PySide6.QtGui import QGuiApplication
from PySide6.QtCore import QObject, QUrl
from PySide6.QtQml import QQmlApplicationEngine
from PySide6.QtQuick import QQuickItem
app=QGuiApplication([])
root=Path(sys.argv[1] if len(sys.argv)>1 else 'pl.local.czteryporyroku').resolve()
pl=os.environ.get('EXPECT_LANGUAGE','en')=='pl'
ui=root/'contents/ui'
xml=ET.parse(root/'contents/config/main.xml')
options={e.get("name"):e.findtext("{*}default") for e in xml.findall('.//{*}entry')}
form=(ui/'config.qml').read_text()
main=(ui/'main.qml').read_text()
assert 'UseSeasons' not in options and 'UseSeasons' not in form+main and 'seasons.checked' not in form
assert set(re.findall(r'property (?:alias|int) cfg_(\w+):',form))==set(options)
assert options['SeasonChoice']=='0'
assert form.count('Controls.ComboBox {')==1 and form.count('Controls.CheckBox {')==6
assert 'Kirigami.FormData.label: root.labels.season' in form
engine=QQmlApplicationEngine()
issues=[]
engine.warnings.connect(lambda errors:issues.extend(str(e.toString()) for e in errors))
def load(txt,f):
    count=len(engine.rootObjects())
    engine.loadData(txt.encode(),QUrl.fromLocalFile(str(ui/f)))
    assert len(engine.rootObjects())==count+1,issues
    return engine.rootObjects()[-1]
# Use Qt Quick Controls without the host's Kirigami layout. Keep the actual controls and bindings.
form=form.replace('import org.kde.kirigami as Kirigami','').replace('Kirigami.FormLayout {','ColumnLayout {').replace('Kirigami.Units.gridUnit','20')
form=re.sub(r'^\s*(Kirigami.FormData.label|twinFormLayouts):[^\n]*','',form,flags=re.M)
form=form.replace('id: selection','id: selection\n        objectName: "list"').replace('id: coords','id: coords\n        objectName: "field"').replace('Controls.Label {','Controls.Label {\n        objectName: "hint"',1)
form=form.replace('id: audioSwitch','id: audioSwitch\n        objectName: "audioSwitch"').replace('id: volume','id: volume\n        objectName: "volume"').replace('visible: coords.visible','objectName: "weatherLabel"\n        visible: coords.visible')
panel=load(form,'config.qml')
assert panel.property('cfg_Wildlife') and options['Wildlife']=='true'
combo=panel.findChild(QObject,'list')
field=panel.findChild(QObject,'field')
hint=panel.findChild(QObject,'hint')
assert (panel.property('cfg_SeasonChoice'),panel.property('cfg_UseTime'),panel.property('cfg_UseWeather'))==(0,True,False)
# Exercise Plasma's configuration in a normal Item. Keep playback off and avoid all network access.
initial=dict(UseTime=True,UseWeather=False,SeasonChoice=0,Animate=False,Sound=False,Coordinates='invalid',Volume=55)
main=main.replace('import org.kde.plasma.plasmoid','').replace('WallpaperItem {','Item {\n    property var configuration: ('+json.dumps(initial)+')').replace('id: player','id: player\n            objectName: "player"')
scene=load(main,'main.qml')
v=scene.findChild(QObject,'conditions')
player=scene.findChild(QObject,'player')
labels=['Automatycznie','Wiosna','Lato','Jesień','Zima'] if pl else ['Automatic','Spring','Summer','Autumn','Winter']
assert combo.property('count')==5
for s,t,w in itertools.product(range(5),[True,False],[True,False]):
    assert panel.setProperty('cfg_SeasonChoice',s)
    panel.setProperty('cfg_UseTime',t)
    panel.setProperty('cfg_UseWeather',w)
    scene.setProperty('configuration',dict(initial,SeasonChoice=s,UseTime=t,UseWeather=w))
    app.processEvents()
    assert combo.property('visible') and combo.property('currentText')==labels[s]
    panel.setProperty("cfg_Animate",True)
    panel.setProperty("cfg_Wildlife",True)
    assert field.property('visible')
    panel.setProperty("cfg_Wildlife",False)
    assert field.property('visible')==(s==0 or t or w)
    classic=s==4 and not t and not w
    assert (('Zimowa dolina' if pl else 'A snowy winter valley') in hint.property('text'))==classic
    assert scene.property('original')==classic
    assert v.property('visible')!=classic
    assert v.property('choice')==s
    if s: assert v.property('season')==s
    assert v.property('mode')==(-1 if classic else {(True,False):3,(False,False):8,(True,True):0,(False,True):7}[t,w])
    for temp in (None, '4', -12.3, 0, 9.9, 10, 10.1, 25.3):
        v.setProperty('reading', {'temperature_2m':temp})
        lit=not w or isinstance(temp,(float,int)) and temp<10
        assert scene.property('fireLit')==lit, (s,t,w,temp)
        assert scene.property('fireLevel')==int(lit)
    v.setProperty('reading',None)
    assert scene.property('fireLit')== (not w)
    assert (('poniżej 10°C' if pl else 'below 10°C') in panel.findChild(QObject,'weatherLabel').property('text'))==w
    audio=panel.findChild(QObject,'audioSwitch')
    assert audio.property('text')==('Trzaskanie drewna' if pl else 'Crackling fire')
    for motion in [True,False]:
        panel.setProperty('cfg_Animate',motion)
        panel.setProperty('cfg_Sound',True)
        assert audio.property('enabled')==motion
        assert panel.findChild(QObject,'volume').property('enabled')==motion
    assert player.property('source').toString().endswith('Original.qml' if classic else 'Fireplace.qml')
    assert v.property('lastRequest')==0
combo.setProperty('currentIndex',2)
assert panel.property('cfg_SeasonChoice')==2
for day,expected in [('2026-07-12',2),('2026-12-25',4)]:
    import datetime
    scene.setProperty('configuration',dict(initial,UseTime=False))
    v.setProperty("seasonTime",datetime.datetime.fromisoformat(day).timestamp()*1000)
    assert v.property('season')==expected and not scene.property('original')
assert not panel.property("cfg_Ambient") and panel.property("cfg_AmbientVolume")==42
panel.setProperty("cfg_Coordinates","51.11, 17.04")
panel.setProperty("method","system")
panel.located(52.1234,-18.751)
assert panel.property("cfg_Coordinates")=="52.12, -18.75"
panel.setProperty("method","system")
panel.located(153,200)
assert panel.property("cfg_Coordinates")=="52.12, -18.75" and panel.property('fallback')
panel.setProperty("method","ip")
panel.located(0.,0.)
assert panel.property("cfg_Coordinates")=="0.00, 0.00"
assert ('Sprawdź' if pl else 'Apply') in panel.property('notice')
bar=load((ui/'Barometer.qml').read_text().replace('required property','property'),'Barometer.qml')
bar.setProperty('animate',False)
bar.setProperty('statusText','invalid')
assert bar.property('condition')==('Lokalizacja?' if pl else 'Location?')
bar.setProperty('statusText','offline')
assert bar.property('condition')==('Brak danych' if pl else 'No data')
for code in [0,1,2,3,45,48,51,55,56,57,61,65,66,67,71,77,80,81,82,85,86,95,96,99]:
    bar.setProperty('reading',dict(weather_code=code,temperature_2m=-3.4,pressure_msl=1013))
    assert bar.property('condition') and bar.property('condition') not in ['Brak danych','No data']
    assert bar.property('temperature')==('−3,4 °C' if pl else '−3.4 °C')
assert bar.property('condition')==('Burza z gradem' if pl else 'Storm with hail')
assert not issues, issues
print('PASS',engine.uiLanguage(),'20 combinations, defaults, manual and automatic seasons, controls, source selection, no network',flush=True)
