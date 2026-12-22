.import "Sky.js" as Sky

// Epoch-based visits stay in sync across screens and survive sleep/resume.
var day=86400000
function rand(n) {
    var x=Math.sin(n*17.1687+2.113)*43758.5453
    return x-Math.floor(x)
}
function localDay(ms,lon) {return Math.floor((ms+lon*240000)/day)}
function dawn(start,loc) {
    // Find the morning crossing of the daylight ramp, near sunrise.
    var lo=start-1800000, hi=lo
    var prev=Sky.sun(lo,loc)[0]
    for (var k=1;k<=26;k++) {
        hi+=1800000
        var next=Sky.sun(hi,loc)[0]
        if (prev<.02 && next>=.02) {
            for (var j=0;j<13;j++) {
                var mid=(lo+hi)*.5
                if(Sky.sun(mid,loc)[0]>=.02)hi=mid
                else lo=mid
            }
            return hi
        }
        lo=hi
        prev=next
    }
    return -1
}
function list(index,loc) {
    var events=[]
    function add(kind,t,len,seed) {
        for(var j=0;j<events.length;j++){
            var e=events[j]
            if(t<e.end+120000 && t+len*1000>e.start-120000)return
        }
        events.push({kind:kind,start:t,end:t+len*1000,seed:seed})
    }
    for (var d=index-1;d<=index+1;d++) {
        var midnight=d*day-loc.lon*240000
        var sunrise=dawn(midnight,loc)
        if(sunrise>0)add(2,sunrise+(rand(174+d)-.5)*720000,7.6,rand(d))
    }
    for (var a=index-1;a<=index+1;a++) {
        var base=a*day-loc.lon*240000
        for(var g=0;g<7;g++){
            var id=a*7+g
            add(1,base+(g+.14+.72*rand(id))*day/7,18,rand(144+id))
        }
    }
    for(var b=index-1;b<=index+1;b++) {
        var start=b*day-loc.lon*240000
        for(var h=0;h<18;h++){
            var n=b*18+h
            var t=start+(h+.18+.64*rand(231+n))*day/18
            var sun=Sky.sun(t,loc)
            if(sun[0]>.25) add(3,t,35+50*rand(n+2642),rand(n+902))
            else if(sun[2]>.72) add(4,t,70+85*rand(n+763),rand(n+123))
        }
    }
    return events.sort(function(a,b){return a.start-b.start})
}

function ease(x) {x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
// Foot travel per cycle agrees with the stance phase in the drawings.
function ground(kind,t,seed) {
    var deer=kind===1
    var scale=deer ? .605:.59
    var stride=(deer?79:105)*scale
    var speed=deer?44:75
    var stop=(5+Math.floor(seed*3))*stride/speed
    var wait=deer?5.4:0
    var travel=t
    var rest=deer && t>=stop && t<stop+wait
    if(deer) {
        var u=t-stop
        if(u>=0)travel=stop+Math.max(0,u-wait)
        // Ease the last and first half-step into the listening pause.
        var span=.55
        if(u<0 && u>-span)travel=stop-span*sqStep(-u/span)
        if(u>=wait && u<wait+span)travel=stop+span*sqStep((u-wait)/span)
    }
    var x=-55+travel*speed
    var phase=(travel*speed/stride)%1
    var cell=deer?Math.floor(32*phase):48+Math.floor(24*phase)
    if(rest) {
        var z=(t-stop)/wait
        cell=32+Math.round(15*ease(z*3)*ease((1-z)*3))
    }
    return [cell,scale,x,353+.135*x+2.7*Math.sin(x*.024)]
}
function sqStep(u) {return u*u*(2-u)}
function bird(kind,t,duration,seed,season,snow) {
    var owl=kind===4
    var x=owl?342:348
    var y=owl?[0,97,100,100,102][season]:[0,41,40,41,42][season]
    y+=snow*((owl?94:30)-y)
    var entry=owl?2.45:1.75, exit=owl?2.1:1.45
    var arrive=Math.max(0,1-t/entry)
    var leave=Math.max(0,1-(duration-t)/exit)
    var air=arrive+leave
    var scale=owl ? .68:.34
    var cell
    if (air>0) {
        var progress=air*air
        var beat=(owl?2.45:4.7)*t
        cell=(owl?96:72)+Math.floor(16*(beat%1))
        x-=arrive>0?(owl?212:405)*progress:-(owl?127:106)*progress
        y-=arrive>0?(owl?181:1)*progress:(owl?166:99)*progress
        y+=Math.min(air*8,1)*(Math.sin(beat*6.283)*1.5+15*Math.sin(3.14*progress))
        scale*=1-.32*progress
    } else if(owl) {
        var glance=(t+seed*3)%10
        cell=112+(glance<4?Math.floor(4*glance):0)
    } else {
        cell=88+Math.floor((t*3.1+seed*6)%8)
    }
    return [cell,scale,x,y]
}
function scene(events,now,season,snow) {
    var actor=[-1,0,0,0],kind=0,trail=[0,0,0],next=60000
    for(var i=0;i<events.length;i++){
        var e=events[i]
        if(e.start>now) {next=Math.min(next,e.start-now);break}
        if(now>=e.end+1500000)continue
        var t=(now-e.start)*.001
        if(now<e.end){
            kind=e.kind
            actor=kind<3?ground(kind,t,e.seed):bird(kind,t,(e.end-e.start)*.001,e.seed,season,snow)
            next=actor[0]>=112 || (actor[0]>=88 && actor[0]<96)?85:33
        }
        if(e.kind<=2 && snow>.02) {
            var progress=now<e.end?actor[2]:500
            trail=[e.kind,progress,snow*ease((e.end+1500000-now)/600000)]
            if(now>=e.end && e.end+900000<now)next=Math.min(next,5000)
        }
    }
    return {actor:actor,kind:kind,trail:trail,delay:Math.max(15,Math.ceil(next))}
}
