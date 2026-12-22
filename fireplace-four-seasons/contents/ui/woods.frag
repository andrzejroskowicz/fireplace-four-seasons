#version 440
#extension GL_GOOGLE_include_directive : require
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec4 bounds;
    vec4 solar;
    vec4 sunTrack; // projected x, lift above ridge, apparent altitude, clock enabled
    vec4 weather;
    vec4 motion;
    vec4 weights;
    vec4 lunar;
    vec4 track;
    vec4 animal;
    vec4 trail;
    vec4 limb;
    vec4 effects; // frost, lightning, strike x, rainbow
};
layout(binding = 1) uniform sampler2D source;
layout(binding = 2) uniform sampler2D landscapes;
layout(binding = 3) uniform sampler2D snowless;
layout(binding = 4) uniform sampler2D seasonsSnow;

layout(binding = 5) uniform sampler2D fauna;
float sq(float f){return f*f;}
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 v){
    vec3 q=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
float noise2(vec2 v){
    vec2 i=floor(v),f=fract(v);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float cloudField(vec2 v){
    return .57*noise2(v)+.27*noise2(v*2.15+13.2)+.16*noise2(v*4.6+7.5);
}
// Rotate each octave to avoid a visible grid in the low cloud banks.
float cloudMass(vec2 p) {
    const mat2 turn=mat2(1.63,1.27,-1.27,1.63);
    float d=.40*noise2(p);
    p=turn*p+9.7;
    d+=.25*noise2(p);
    p=turn*p+13.8;
    d+=.17*(1.-abs(1.-2.*noise2(p)));
    p=turn*p+3.1;
    d+=.115*noise2(p);
    return d+.065*noise2(turn*p)-.024;
}

// A high sheet closes the gaps at full cover. Its opacity is independent
// of the depth of the lower banks, which stay sculpted even at 100%.
vec3 weatherSky(vec2 q,vec3 skyColor,float high,float sun,out float cover,out float transmission) {
    float c=weather.x;
    float day=solar.x, warm=solar.y, night=solar.z;
    float horizon=smoothstep(85.,192.,q.y);
    float wet=max(weather.z,weather.w);
    float sheet=smoothstep(.64,1.,c);
    float light=day+.38*(1.-day-night);
    float glow=warm*(.36+.64*sun)*(.55+.45*horizon);
    vec3 pearl=mix(vec3(.16,.218,.323),vec3(.997,.975,.936),light);
    vec3 slate=mix(vec3(.032,.060,.124),vec3(.309,.401,.536),light);
    vec3 silver=mix(vec3(.107,.155,.245),vec3(.77,.841,.92),light);
    pearl+=glow*vec3(.53,.19,.076);
    silver+=glow*vec3(.36,.11,.041);
    vec3 veil=mix(silver,pearl,sat(.47+1.4*(.5-high)+.27*horizon));
    float highCover=mix(smoothstep(.48,.66,high+.58*c-.466),1.,sheet);
    highCover*=smoothstep(0.,.24,c);
    vec3 behind=mix(skyColor,veil,highCover);

    // Low clouds drift faster, with their outlines compressed at the ridge.
    vec2 p=vec2((q.x-motion.w*.94)*.013,(q.y-115.)*(.025+.012*horizon));
    vec2 warp=vec2(noise2(p*.79+8.7),noise2(p*1.63+5.1))-.5;
    p+=.43*warp;
    float body=cloudMass(p);
    float lightX=sunTrack.w>.5 ? sunTrack.x : mix(320.,1416.,solar.w);
    vec2 ray=vec2((lightX-q.x)*.00014,mix(-.22,.19,warm));
    float facing=body-cloudMass(p+ray);
    float density=body+.64*(c-.53);
    float low=smoothstep(.395,.545,density)*smoothstep(0.,.2,c);
    float deep=smoothstep(.36,.70,body);
    float edge=1.-smoothstep(.41,.70,density);
    float shade=sat(.93-.75*deep+1.24*facing+.22*edge-.16*sheet+.05*horizon);
    vec3 bank=mix(slate,silver,shade);
    bank=mix(bank,pearl,sat(1.23*facing+.55*edge+.14*(1.-deep)));
    bank=mix(bank,pearl,.43*(1.-smoothstep(.31,.82,c)));
    bank+=glow*vec3(.21,.045,.02)*(1.-deep);
    cover=mix(highCover,1.,low);
    // Keep fine cloud edges translucent even as the bank fills the sky.
    transmission=(1.-highCover*(.56+.42*sheet))*(1.-low*(.67+.33*deep));
    vec3 result=mix(behind,bank,low);
    result=mix(result,veil,cover*.25*horizon*horizon);
    return result*(1.-cover*(.18*weather.w+.045*wet));
}

// World-space precipitation projected at several distances. Translation is continuous
// as wind changes, so particles do not jump when a new weather report arrives.
float flakes(vec2 q,float cell,float rad,float speed,float seed,float density) {
    vec2 st=(q-vec2(motion.y*speed*.19,motion.x*speed))/cell+seed;
    vec2 id=floor(st);
    vec2 f=fract(st);
    float h=hash(id+seed);
    if(h>density) return 0.;
    float phase=6.283185*hash(id.yx+4.751);
    float u=.2+.6*hash(id+92.173)+.135*sin(phase+motion.x*1.14+seed);
    float v=.21+.58*hash(id-64.1)+.09*cos(phase+motion.x*1.67);
    vec2 d=(f-vec2(u,v))*cell;
    d.x-=d.y*clamp(motion.z*.21,-.57,.57);
    d.y*=.86;
    float r=rad*(.59+.65*hash(id.yx+32.22));
    float glow=exp(-dot(d,d)/(r*r+.1));
    float feather=1.-smoothstep(.0,r*1.12,length(d));
    return (.65*glow+.35*feather)*(.84+.16*sin(phase+motion.x*2.))*smoothstep(0.,.07,density-h);
}
float streaks(vec2 q,float speed,float seed,float density){
    vec2 st=(q-vec2(motion.y*speed*.053,motion.x*speed))/vec2(16.,47.)+seed;
    vec2 id=floor(st);
    float h=hash(id);
    if(h>density)return 0.;
    vec2 d=fract(st)-vec2(.21+.58*hash(id+7.),.3+.4*hash(id.yx-2.37));
    d*=vec2(16.,47.);
    d.x-=d.y*clamp(motion.z*.053,-.23,.23);
    return (1.-smoothstep(.0,.82,abs(d.x)))*(1.-smoothstep(.0,7.+7.*hash(id.yx+3.21),abs(d.y)))*smoothstep(0.,.09,density-h);
}
// Airborne petals and tumbling beech leaves. Projected width follows the
// turn of a curved surface about its midrib. Spawn points are above the frame.
vec3 driftLeaf(vec3 color,vec2 q,float k,float spring,float light){
    float speed=mix(.077,.123,hash(vec2(k,17.1)));
    float a=fract(motion.x*speed+.137+k*.61803);
    float lane=hash(vec2(k+4.,floor(motion.x*speed+.137+k*.61803)));
    float phi=a*20.+k*3.;
    float y=mix(38.,558.,a)+7.*cos(phi*.8);
    if(abs(y-q.y)>14.)return color;
    float x=(q.x>830.?1217.:72.)+lane*367.+23.*sin(phi*.76)+14.*cos(phi*1.22)+13.*motion.z*(a-.5);
    float w=sin(phi+sin(phi*.73));
    vec2 d=q-vec2(x,y);
    float angle=1.13*sin(phi*.61)+.18*motion.z;
    vec2 l=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*d;
    float size=mix(4.5,8.,hash(vec2(93.,k)))*mix(1.,.55,spring);
    float span=abs(l.x/size);
    float r=(.15+.54*abs(w))*sqrt(sat(1.-span*span))*(1.-.6*span);
    float shape=max(abs(l.y/size-.23*span*span*w)-r,span-1.);
    float alpha=1.-smoothstep(-.07,.15,shape);
    vec3 leaf=mix(vec3(.71,.133,.012),vec3(1.,.654,.092),hash(vec2(5.,k)));
    leaf=mix(leaf,vec3(1.,.86,.87),spring);
    leaf*=light*(.85+.22*w);
    return mix(color,leaf,alpha*.88);
}
vec3 fireflies(vec3 c,vec2 q,float strength){
    vec2 id=floor(q/vec2(95.,111.));
    float n=hash(id);
    vec2 xy=fract(q/vec2(95.,111.))-.5;
    float a=motion.x*(.47+n*.49)+61.*n;
    vec2 d=xy*vec2(95.,111.)-vec2(28.*sin(a),22.*cos(a*.67+12.*n));
    float flash=pow(.5+.5*cos(a*1.38+31.*n),3.)*smoothstep(222.,387.,q.y);
    return c+vec3(.85,.96,.29)*strength*flash*(exp(-dot(d,d)*.58)+.21*exp(-dot(d,d)*.026));
}
// The same snow mask is used for the scene and for occluding the distant fireworks.
float snowCell(vec2 a) {
    vec3 n=fract(a.xyx*vec3(.1031,.11969,.13787));
    n+=dot(n,n.yzx+19.19);
    return fract((n.x+n.y)*n.z);
}
float coverNoise(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(snowCell(i),snowCell(i+vec2(1.,0.)),f.x),
               mix(snowCell(i+vec2(0.,1.)),snowCell(i+vec2(1.)),f.x),f.y);
}
vec3 laySnow(vec3 dry,vec2 base,float amount) {
    float leaf=weights.x+weights.y+weights.z;
    if(amount<=.0001 || leaf<.0001) return dry;
    vec2 uv=base*vec2(1.,4.);
    vec2 coord=uv*vec2(1.,1./3.);
    vec3 white=(texture(seasonsSnow,coord).rgb*weights.x
        +texture(seasonsSnow,coord+vec2(0.,1./3.)).rgb*weights.y
        +texture(seasonsSnow,coord+vec2(0.,2./3.)).rgb*weights.z)/leaf;
    float blend=1.;
    if(amount<.999) {
        // Settle first on the bright upper faces of boughs and on the river banks.
        vec2 st=uv*vec2(1024.,512.);
        float variation=.55*coverNoise(st/24.)+.30*coverNoise(st/7.)+.15*coverNoise(st/2.);
        float top=smoothstep(.35,.91,min(white.b,white.g));
        float cutoff=clamp(.32+.415*(1.-top)+.43*(variation-.5)+.095*(.75-uv.y),.15,.85);
        blend=smoothstep(cutoff-.145,cutoff+.145,amount);
    }
    return mix(dry,white,blend*leaf);
}

// A slow, intermittent rivulet in each active lane. Small drops collect on
// untouched glass, disappear in the wake and gradually form again.
vec3 rainGlass(vec2 q,float amount) {
    float lane=floor(q.x/54.);
    float n=hash(vec2(lane,12.41));
    float cycle=motion.x*(.033+.042*n)+n*31.;
    float t=fract(cycle);
    vec2 path=vec2(lane,floor(cycle));
    float flow=smoothstep(.04,.19,amount-.73*hash(path+.43));
    float head=47.+490.*(t-.034*sin(18.84956*t));
    float axis=54.*(lane+.21+.58*hash(path+.1))+2.15*sin(q.y*.053+15.*n)+.65*sin(q.y*.21);
    vec2 d=vec2(q.x-axis,q.y-head);
    float wake=flow*smoothstep(-6.,1.,-d.y)*(1.-smoothstep(3.,7.,abs(d.x)))*(1.-smoothstep(19.,240.,-d.y));
    float radius=2.3+1.6*n+.51*sin(t*21.);
    vec2 p=d/vec2(radius,1.51*radius);
    p.x*=1.+.32*max(0.,-p.y);
    float r=length(p);
    float shape=flow*(1.-smoothstep(.75,1.17,r));
    float gloss=shape*(.55*exp(-dot(p+vec2(.31,.43),p+vec2(.31,.43))*19.)-.17*p.y-.08);
    vec2 bend=p*shape;
    vec2 cell=q/vec2(16.,18.);
    vec2 id=floor(cell);
    float s=hash(id+.84);
    float appear=smoothstep(0.,.16,amount-s)*(1.-wake);
    if(appear>.001) {
        vec2 b=(fract(cell)-.17-.66*vec2(hash(id+1.),hash(id+7.82)))*vec2(16.,18.);
        float size=(.78+1.8*hash(id+4.4))*(.77+.22*sin(motion.x*.54+31.*s));
        b/=vec2(size,size*1.17);
        float mask=appear*(1.-smoothstep(.56,1.24,length(b)));
        bend+=b*mask*.74;
        gloss+=mask*(.46*exp(-dot(b+vec2(.31,.43),b+vec2(.31,.43))*8.)-.19*b.y-.08);
    }
    return vec3(bend,gloss+.052*wake);
}

// Crystals grow in small fans from cold corners. The centres stay transparent.
vec3 ice(vec3 base,vec2 pos,float amount,float night) {
    vec2 p=min(pos,bounds.zw-pos);
    float extent=length(p*vec2(.88,1.07));
    if(extent>158.*amount+14.) return base;
    vec2 uv=pos+bounds.xy;
    float grains=noise2(uv*.72);
    float veins=cloudField(uv*.082);
    float rim=(.12+.87*amount)*(42.+106.*veins+11.*grains);
    float mask=amount*(1.-smoothstep(.34*rim,rim,extent));
    uv.x+=.38*uv.y+3.*veins;
    vec2 bud=floor(uv/28.);
    vec2 d=mod(uv,28.)-14.+6.*(hash(bud+4.)-.5);
    float a=atan(d.y,d.x)+6.*hash(bud);
    float branch=abs(sin(a*3.))*length(d);
    float feather=abs(fract(.33*length(d)-.18*branch)-.5);
    float needles=(1.-smoothstep(0.,1.4,branch))+.75*(1.-smoothstep(.02,.23,feather))*(1.-smoothstep(.3,5.,branch));
    needles*=1.-smoothstep(7.,15.,length(d));
    float crystals=mask*(.11+.36*grains+.25*veins+.52*needles);
    return mix(base,mix(vec3(.86,.95,1.),vec3(.46,.64,.82),night),min(.81,crystals));
}

// One distant, branching discharge, occluded by the mountain skyline.
vec3 stormLight(vec2 q,float sky,float night) {
    float h=q.y-72.;
    float x=q.x-effects.z;
    float glow=exp(-abs(x)*.006-abs(h-52.)*.009);
    float fork=0.;
    if(abs(x)<90. && h<120. && sky>.02) {
        float offset=14.*(noise2(vec2(effects.z,h*.09))-.5)+5.*(noise2(vec2(h*.35,36.))-.5);
        float core=x-.29*(h-42.)-offset;
        fork=exp(-abs(core)*1.6)+.19*exp(-abs(core)*.22);
        float second=x+.44*(h-42.)-.62*offset;
        fork+=.63*exp(-abs(second)*2.)*smoothstep(41.,48.,h)*(1.-smoothstep(58.,88.,h));
    }
    return vec3(.70,.80,1.)*(glow*(.066+.21*sky)+.60*fork*sky)*(1.-.2*night);
}


#include "canopy.glsl"
#include "wildlife.glsl"
void main() {
    vec2 q=bounds.xy+qt_TexCoord0*bounds.zw;
    vec3 plate=texture(source,q/vec2(1672.,941.)).rgb;
    float x=q.x,y=q.y;
    // Keep the dark timber, frame and pillow in front of the glass.
    float blue=smoothstep(.002,.045,plate.b-plate.r);
    float edge=min(min(qt_TexCoord0.x,1.-qt_TexCoord0.x)*bounds.z,min(qt_TexCoord0.y,1.-qt_TexCoord0.y)*bounds.w);
    float alpha;
    float day=solar.x, warm=solar.y, night=solar.z, west=solar.w;
    float clouds=weather.x, fog=weather.y, snow=weather.z, rain=weather.w;
    if(trail.w>.5) {
        float clipEdge=smoothstep(.15,1.8,edge);
        fragColor=visitor(q-bounds.xy,x>800.,vec3(0.),.18,.39,.2,1.)*clipEdge*qt_Opacity;
        return;
    }
    float clear=1.-clouds;
    float exposure=day+.28*(1.-day-night);
    // One world position per fragment. Seasons only change the surface and lighting.
    float living=1.-weights.w;
    float u=.5*(step(800.,x)+qt_TexCoord0.x);
    float v=(3.+505.*qt_TexCoord0.y)/2048.;
    vec3 bead=vec3(0.);
    if(lunar.w<.5 && rain>.002) {
        bead=rainGlass(q,rain);
        // Refract the view through curved water, before shading sky and forest.
        u+=bead.x*.0037;
        v+=bead.y*.0018;
        u=clamp(u,.0005,.9995);
        v=clamp(v,.001,.249);
    }
    vec2 crown=canopySample(vec2(u,v),limb);
    u=crown.x;
    v=crown.y;
    vec3 winter=texture(landscapes,vec2(u,v+.75)).rgb;
    if(lunar.z*weights.w>0.) winter=mix(winter,texture(snowless,vec2(u,4.*v)).rgb,lunar.z);
    vec3 seasonPlate=weights.x*texture(landscapes,vec2(u,v)).rgb
        +weights.y*texture(landscapes,vec2(u,v+.25)).rgb
        +weights.z*texture(landscapes,vec2(u,v+.50)).rgb
        +weights.w*winter;
    seasonPlate=laySnow(seasonPlate,vec2(u,v),track.w);
    float glass=1.-smoothstep(0.,2.2,max(78.-y,y-496.));
    if(x>1500. && y>446.)glass*=blue;
    alpha=glass*smoothstep(.15,1.8,edge)*qt_Opacity;
    float L=dot(seasonPlate,vec3(.24,.62,.14));
    float far=(1.-smoothstep(.25,.78,qt_TexCoord0.y))*smoothstep(-.06,.22,seasonPlate.b-seasonPlate.r);
    float openSky=smoothstep(.55,.78,L)*smoothstep(.72,.93,seasonPlate.b)
                  *smoothstep(.01,.14,seasonPlate.b-seasonPlate.r)*(1.-smoothstep(.195,.29,qt_TexCoord0.y));
    // Snow, unlike the sky, is almost neutral even under the brightest light.
    float winterSky=smoothstep(.09,.24,seasonPlate.b-seasonPlate.r)*smoothstep(.8,.958,seasonPlate.b)
                  *(1.-smoothstep(.19,.254,qt_TexCoord0.y));
    float sky=mix(openSky,winterSky,weights.w+living*track.w);
    float late=weights.z+weights.w;
    float ridge=mix(183.+6.*late,178.+5.*late,step(800.,x))-4.*weights.z*track.w;
    vec2 sunPos=sunTrack.w>.5 ? vec2(sunTrack.x,ridge+15.-sunTrack.y)
                             : vec2(mix(320.,1416.,west),183.);
    float sun=exp(-length((q-sunPos)/vec2(126.,62.)));
    float zone=exp(-sq((y-189.)/87.));
    float overcast=clamp(clouds*.92+mix(.06,.27,lunar.w)*fog,0.,1.);
    float flurry=lunar.w*weights.w;
    // A passing flurry still leaves light on the snow and between the clouds.
    overcast*=1.-.54*flurry;
    // The light direction during twilight follows the sun's hour angle.
    vec3 neutral=mix(vec3(L),seasonPlate,.90);
    vec3 evening=neutral*vec3(.73,.73,.86)+vec3(.018,.038,.075);
    vec3 underMoon=mix(vec3(L),seasonPlate,.39)*vec3(.20,.29,.45)+vec3(.009,.013,.043);
    vec3 snowyDusk=pow(max(seasonPlate,vec3(0.)),vec3(1.40,1.32,1.20))*vec3(.47,.67,.91)+vec3(.01,.03,.075);
    evening=mix(evening,snowyDusk,weights.w*(1.-lunar.z)+living*track.w);
    underMoon=mix(underMoon,seasonPlate*vec3(.14,.225,.37)+vec3(.002,.011,.036),weights.w);
    vec3 color=mix(mix(underMoon,evening,1.-night),neutral*.96,day);
    color*=1.-.033*sin(.37*motion.x+.05*q.x)*smoothstep(.54,.91,L)*living;
    vec3 haze=mix(vec3(.12,.17,.25),vec3(.74,.805,.84),exposure);
    vec3 twilight=mix(vec3(1.,.51,.223),vec3(1.,.398,.19),west);
    float golden=warm*clear*(.26+.89*sun+.34*zone);
    color=mix(color,twilight,clamp(golden*(far*.53+L*.41),0.,.84));
    color+=warm*(1.-.84*clouds)*vec3(.38,.139,.032)*L*(.37+zone);
    color=mix(color,vec3(dot(color,vec3(.24,.57,.19)))*vec3(.91,.982,1.09),mix(.30+.15*(1.-smoothstep(.27,.59,qt_TexCoord0.y)),.77,lunar.w)*overcast);
    color*=1.-.22*day*overcast;
    vec3 skyColor=mix(vec3(.022,.048,.118),vec3(.39,.642,.856),1.-night);
    skyColor+=vec3(.18,.161,.065)*day;
    skyColor+=vec3(.28,.20,.125)*smoothstep(63.,200.,y)*(1.-.83*night);
    skyColor=mix(skyColor,twilight+vec3(.10,.12,.083),sat(warm*(.6+zone*.4+sun*.4)));
    if(sunTrack.w>.5) {
        // Preserve the cool upper sky opposite the rising or setting sun.
        float upper=1.-smoothstep(68.,193.,y);
        skyColor=mix(skyColor,vec3(.29,.43,.72),warm*upper*(.61-.36*sun));
    }
    float noise=cloudField(q*vec2(.0064,.018)-vec2(motion.w*.0031,0.));
    float cover=0., transmission=1.;
    if(lunar.w<.5) {
        if(sky>0. && clouds>0.) skyColor=weatherSky(q,skyColor,noise,sun,cover,transmission);
    } else {
        cover=smoothstep(.14,.66,noise+clouds-.61);
        transmission=1.-cover*.92;
        skyColor=mix(skyColor,haze*(.60+.56*noise),max(.77*overcast,cover*.92));
    }
    if(flurry>0. && sky>0.) {
        // Thin bands move across a blue zenith and a brighter horizon.
        float toward=sat(.24+sun+.32*zone);
        float horizon=smoothstep(69.,195.,y);
        float litEdge=sat(warm*(.28+.82*toward));
        vec3 blueSky=mix(vec3(.016,.038,.108),vec3(.235,.452,.74),1.-night);
        blueSky+=vec3(.072,.144,.126)*day;
        blueSky+=vec3(.37,.28,.112)*horizon*(1.-.90*night);
        vec3 sunsetSky=mix(vec3(.53,.46,.70),vec3(1.,.51,.36),horizon);
        sunsetSky=mix(sunsetSky,vec3(1.,.825,.54),horizon*horizon*toward);
        blueSky=mix(blueSky,sunsetSky,litEdge);
        float wisps=cloudField(q*vec2(.010,.060)-vec2(motion.w*.005,0.)+17.);
        float density=.61*noise+.39*wisps;
        float bands=smoothstep(.43,.64,density);
        float rim=smoothstep(.36,.51,density)*(1.-smoothstep(.51,.68,density));
        vec3 vapour=mix(vec3(.088,.125,.212),vec3(.91,.947,1.),exposure);
        vapour=mix(vapour,vec3(1.,.615,.49)+vec3(.04,.19,.12)*rim,litEdge);
        vec3 broken=mix(blueSky,vapour,.62*bands+.26*rim);
        skyColor=mix(skyColor,broken,flurry);
        cover=mix(cover,bands*.64,flurry);
        transmission=mix(transmission,1.-bands*.72-rim*.20,flurry);
    }
    vec2 stars=q/vec2(14.,12.);
    vec2 sid=floor(stars);
    vec2 sd=fract(stars)-vec2(.18+.64*hash(sid+.46),.19+.62*hash(sid+1.93));
    float star=smoothstep(.58,.93,hash(sid))*exp(-dot(sd,sd)*540.);
    // The local horizon is drawn at the ridgeline. Keep the same instant of
    // contact even where the seasonal artwork shifts the ridge by a few pixels.
    float localHorizon=173.+5.*(weights.z+weights.w)
        -track.w*(3.*(weights.x+weights.y)+6.*weights.z)
        +4.5*smoothstep(1275.,1319.,track.x)-1.25*smoothstep(1338.,1360.,track.x);
    vec2 centre=track.xy+vec2(0.,(localHorizon-175.)*(1.-smoothstep(.25,3.,track.z)));
    vec2 disc=(q-centre)/16.5;
    float r=length(disc);
    float limb=1.-smoothstep(.946,1.04,r);
    float fraction=clamp(.5+.5*lunar.y,0.,1.);
    float present=smoothstep(0.,.042,track.z)*smoothstep(.0008,.006,fraction);
    skyColor+=night*clear*(1.-cover)*vec3(.72,.814,1.)*star*(1.-limb*present);
    color=mix(color,skyColor,sky);
    if(present>0. && r<8. && q.y<192.) {
        float z=sqrt(max(0.,1.-r*r));
        float incidence=disc.x*lunar.x+z*lunar.y;
        float lit=smoothstep(-.032,.04,incidence);
        float moonHaze=mix((1.-cover)*(1.-.52*clouds),.69,lunar.w);
        float lightThroughCloud=present*moonHaze*(.27+.29*(1.-day)+.44*night);
        // Both arcs are compressed to fit the artwork. Dim the moon near
        // the sun to avoid a spurious eclipse when their projections cross.
        float glare=smoothstep(-1.,1.,sunTrack.z)*(1.-smoothstep(35.,160.,distance(centre,sunPos)));
        lightThroughCloud*=1.-glare;
        float maria=.52*noise2(disc*5.+3.)+.32*noise2(disc*12.+9.)+.16*noise2(disc*28.);
        vec3 ivory=vec3(1.,.992,.916)*(.81+.22*maria+.05*z);
        float opening=smoothstep(.892,.98,seasonPlate.b)*smoothstep(.048,.15,seasonPlate.b-seasonPlate.r)
                     *smoothstep(.018,.072,seasonPlate.b-seasonPlate.g);
        // Keep the moon behind the mountains, the twigs, clouds and precipitation.
        color+=sky*night*lightThroughCloud*vec3(.53,.67,.95)*fraction*.275*exp(-r*.76)*smoothstep(0.,1.,track.z);
        color=mix(color,ivory,opening*limb*lit*lightThroughCloud);
    }

    color+=vec3(.259,.15,.043)*sun*warm*(1.-overcast);
    // The disc is behind the same moving cloud banks, trees and mountain
    // silhouette as the rest of the sky. Snow on branches is nearly neutral.
    if(sunTrack.w>.5 && sunTrack.z>0. && y<210. && abs(x-sunPos.x)<155.) {
        float distanceToSun=length(q-sunPos);
        float radius=15.;
        float discLight=1.-smoothstep(radius-.8,radius+.65,distanceToSun);
        float aperture=smoothstep(.924,.975,seasonPlate.b)
                      *smoothstep(.050,.114,seasonPlate.b-seasonPlate.r)
                      *smoothstep(.016,.052,seasonPlate.b-seasonPlate.g)
                      *(1.-smoothstep(ridge-.7,ridge+2.2,y));
        float rising=smoothstep(0.,.065,sunTrack.z);
        float low=1.-smoothstep(1.,10.,sunTrack.z);
        float scatter=(1.-.81*fog)*(1.-.42*max(snow,rain));
        float direct=transmission*scatter;
        float corona=exp(-max(0.,distanceToSun-radius)*.090);
        float glow=exp(-sq(distanceToSun/62.));
        float limbShade=smoothstep(radius*.55,radius,distanceToSun);
        vec3 core=vec3(1.,1.,.992)-vec3(0.,.028,.24)*low*(.52+.48*limbShade);
        vec3 gold=mix(vec3(1.,.91,.56),vec3(1.,.715,.212),low);
        float halo=(.35*corona+.22*glow)*(.09+.91*transmission)*scatter;
        color=mix(color,max(color,gold),aperture*rising*halo);
        color+=aperture*rising*halo*vec3(.29,.156,.036);
        color=mix(color,core,aperture*rising*discLight*direct);
    }

    // The hills are visible between the high branches and the near treeline.
    float height=qt_TexCoord0.y;
    float inward=mix(qt_TexCoord0.x,1.-qt_TexCoord0.x,step(800.,x));
    float valley=smoothstep(.03,.44,inward)*smoothstep(.09,.28,L);
    valley*=smoothstep(.15,.26,height)*(1.-smoothstep(.34,.55+.09*inward,height));
    float mist=0.;
    if(lunar.w>.5) {
        // Keep the distant ridgeline visible through snow showers.
        mist=(.47+.54*far)*(.79+.37*noise)*fog;
        color=mix(color,haze,clamp(mist+.14*overcast*far,0.,.89));
    } else {
        if(fog>.001) {
            float banks=cloudField(q*vec2(.008,.045)-vec2(motion.w*.015,0.));
            float depth=1.-smoothstep(.26,.55,height);
            float ribbon=exp(-sq((height-.365-.069*(banks-.5))/.075));
            mist=valley*fog*(.18+.19*depth+.18*ribbon)*(.42+1.00*banks);
        }
        color=mix(color,haze,min(.53,mist+.056*overcast*valley));
        if(effects.w>.001 && sky>.01) {
            float arc=length(q-vec2(1510.,336.));
            vec3 spectrum=exp(-pow(abs(vec3(arc)-vec3(245.,238.,231.))*.142,vec3(2.)));
            color=mix(color,vec3(.39)+.61*spectrum,.32*effects.w*sky*max(max(spectrum.x,spectrum.y),spectrum.z));
        }
        if(effects.y>.001) color+=stormLight(q,sky,night)*effects.y;
    }
    if(animal.x>=0. || trail.z>0.) {
        vec4 guest=visitor(q-bounds.xy,x>800.,seasonPlate,day,night,clouds,weights.w*(1.-lunar.z)+living*track.w);
        color=guest.rgb+(1.-guest.a)*color;
    }
    if(living>.001){
        float brightness=(.27+.73*exposure+.17*warm)*(1.-.33*overcast);
        float fall=weights.x+weights.z;
        if(fall>.001){
            vec3 over=color;
            float seed=step(800.,x)*27.3;
            for(int i=0;i<5;i++){
                over=driftLeaf(over,q,float(i)+seed,weights.x/fall,brightness);
            }
            color=mix(color,over,fall*(1.-.7*mist)*(1.-.85*track.w));
        }
        color=fireflies(color,q,(1.-smoothstep(.0,.28,track.w))*weights.y*max(night,.42*(1.-day))*clear*(1.-fog));
    }
    if(snow>.002 && y<486.){
        float s=.58*flakes(q,17.,.94,22.,1.47,snow)+.74*flakes(q,25.,1.33,36.,29.1,snow);
        s+=.79*flakes(q,31.,1.66,49.,44.2,snow*.86);
        s+=.64*flakes(q,39.,2.05,63.,13.4,snow*.67);
        s+=.42*flakes(q,56.,3.61,80.,95.2,snow*.54);
        color=mix(color,mix(vec3(.95,.989,1.),vec3(.612,.73,.886),night),min(1.,s)*(1.-smoothstep(477.,486.,y)));
    }
    if(rain>.002 && y<486.){
        float r=.36*streaks(q,295.,19.,rain)+.48*streaks(q,428.,72.,rain*.84);
        r+=.38*streaks(q,211.,123.,rain*.91);
        color=mix(color,mix(vec3(.79,.88,.94),vec3(.39,.49,.59),night),sat(r));
    }
    if(lunar.w<.5) {
        color+=bead.z*mix(1.,.51,night);
        if(effects.x>.002) color=ice(color,qt_TexCoord0*bounds.zw,effects.x,night);
    }
    fragColor=vec4(clamp(color,0.,1.)*alpha,alpha);
}
