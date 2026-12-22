// Two cantilevered limbs, each with a secondary joint and a lighter fork.
// Rates are in radians per second. States belong to the wallpaper instance.
function limb() {
    return { angle: [0,0,0,0], velocity: [0,0,0,0] }
}
function step(state, side, dt, t, speed, direction, snow, breeze) {
    // Limit wind loading to keep extreme weather comfortable on a desktop.
    var load = Math.min(1,Math.max(0,(speed-.15)/12))
    var force = load*(1.38-.38*load)
    var a=state.angle, v=state.velocity
    var u=t-side*.47
    var gust=.49*Math.sin(u*1.1)+.26*Math.sin(u*2.52)+.25*Math.sin(u*.47)
    var wave=.52*Math.sin(1.71*u+side)+.31*Math.sin(2.94*u+.25)+.17*Math.sin(4.21*u+side*.6)
    var lateral=-Math.sin(direction)
    var depth=-Math.cos(direction)
    var swing=wave*.57+gust*.73+.22*lateral+.09*breeze
    // Snow adds inertia. The base is stiffer than either distal joint.
    var response=(1-.27*snow)*(side===0 ? 1 : 1.12)
    var gain=force*(1-.19*load)*(1-.23*snow)*(side===0 ? 1 : 1.25)
    var delta=Math.min(.12,dt)
    var count=Math.max(1,Math.ceil(delta*60))
    var h=delta/count
    var rest0=gain*.0085*swing*(.28+.72*load)
    var rest1=gain*.0145*(swing+.28*Math.sin(4.76*u+side))
    var rest2=gain*.032*(.56*depth+.58*gust-.41*wave)
    var rest3=gain*.014*(.48*Math.sin(5.1*u+side)+.26*Math.sin(7.7*u)+.43*wave)
    for (var j=0;j<count;j++) {
        for (var i=0;i<4;i++) {
            var omega=response*(i===0?3.15:i===1?4.7:i===2?3.7:7.8)
            var aim=i===0?rest0:i===1?rest1+.21*a[0]:i===2?rest2:rest3+.16*a[1]
            var damping=i===3 ? .49 : .65
            v[i]+=h*omega*(omega*(aim-a[i])-2*damping*v[i])
            a[i]+=v[i]*h
        }
    }
    if (load===0) {
        for (var k=0;k<4;k++) {
            if (Math.abs(a[k])<.000015 && Math.abs(v[k])<.00006) a[k]=v[k]=0
        }
    }
    return Qt.vector4d(a[0],a[1],a[2],a[3])
}
