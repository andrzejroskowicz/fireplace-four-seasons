#version 440
#extension GL_GOOGLE_include_directive : require
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec4 weights;
    vec4 burst;
    vec4 pane;
    vec4 limb;
    float wind;
    float bareMix;
    float snowAmount;
};
layout(binding = 1) uniform sampler2D source;
layout(binding = 2) uniform sampler2D snowless;
layout(binding = 3) uniform sampler2D seasonsSnow;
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


float sqr(float x) {return x*x;}
float hash(float n) {
    vec3 p=fract(vec3(n)*vec3(.1031,.11369,.13787));
    p+=dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
}
vec3 tint(float n) {
    if(n<.37) return vec3(1.,.61,.21);
    if(n<.54) return vec3(1.,.17,.155);
    if(n<.70) return vec3(.26,.64,1.);
    if(n<.82) return vec3(.34,1.,.72);
    if(n<.91) return vec3(.78,.39,1.);
    return vec3(1.,.84,.55);
}
// Use the registered daylight texture to keep lights behind the ridge, snow and twigs.
#include "canopy.glsl"
float aperture(vec2 pos){
    vec2 uv=pos/vec2(419.-2.*pane.z,421.);
    vec2 sampleAt=vec2(.5*(uv.x+pane.z),(3.+505.*uv.y)/2048.);
    sampleAt=canopySample(sampleAt,limb);
    vec3 c=weights.x*texture(source,sampleAt).rgb
          +weights.y*texture(source,sampleAt+vec2(0.,.25)).rgb
          +weights.z*texture(source,sampleAt+vec2(0.,.5)).rgb
          +weights.w*mix(texture(source,sampleAt+vec2(0.,.75)).rgb,texture(snowless,sampleAt*vec2(1.,4.)).rgb,bareMix);
    c=laySnow(c,sampleAt,snowAmount);
    float sky=smoothstep(.892,.98,c.b)*smoothstep(.048,.15,c.b-c.r)*smoothstep(.018,.072,c.b-c.g);
    float edge=min(min(pos.x,419.-2.*pane.z-pos.x),pos.y-1.);
    return sky*smoothstep(0.,2.2,edge)*(1.-smoothstep(102.,117.,pos.y));
}
vec3 ascent(vec2 p,float t,float seed){
    float angle=(seed-.5)*.51;
    float height=34.*t-53.*t*t;
    float dy=p.y+height;
    float u=p.x+angle*p.y+.45*sin(.16*p.y+5.*seed);
    float trail=exp(-sqr(u/.62))*exp(-max(0.,dy)*.148)*smoothstep(-.4,.4,dy);
    float d2=u*u+dy*dy;
    float grain=.54+.46*sin(2.6*p.y+t*9.);
    return vec3(1.,.67,.29)*(.63*trail*grain+.95*exp(-d2/1.44)+.23*exp(-d2/15.));
}
vec3 shell(vec2 p,float t,float size,float seed,float tone){
    vec3 color=tint(tone);
    vec3 gold=vec3(1.,.64,.25);
    bool weeping=tone<.24;
    float distance2=dot(p,p);
    float drag=weeping ? 1.43 : 1.94;
    float span=size*(1.-exp(-drag*t));
    float reach=span*1.12+9.;
    float gravity=weeping?8.7:5.7;
    vec2 drift=vec2(1.05*clamp(wind,-2.5,2.5)*t*t,gravity*t*t-4.*t);
    vec3 sum=(.56*vec3(1.,.89,.71)+.44*color)*exp(-t*12.)*
             (1.3*exp(-distance2/12.)+.29*exp(-distance2/207.));
    sum+=color*.16*exp(-distance2/(222.+.86*span*span))*exp(-1.37*t);
    if(length(p-drift)>reach+10.) return sum;
    float first=seed*117.74+1.;
    // A shell of stars in three dimensions. Project each ballistic path onto the
    // window plane. Atmospheric drag slows the expansion before gravity takes over.
    for(int i=0;i<64;i++){
        float k=float(i);
        float s=first+k;
        float r=hash(s), j=hash(s+78.);
        float life=(weeping?1.56:1.04)+j*(weeping?1.08:.96);
        if(t>life) continue;
        float z=1.-(k+.5)/32.;
        float angle=k*2.39996323+seed*6.28+.17*(j-.5);
        vec2 dir=vec2(cos(angle),sin(angle))*sqrt(1.-z*z)*(.70+.36*r);
        vec2 head=dir*span+drift;
        vec2 delta=p-head;
        float tailTime=max(0.,t-(weeping?.65:.38)*(.72+.42*j));
        vec2 tail=dir*(size*(1.-exp(-drag*tailTime)))+
            vec2(1.05*clamp(wind,-2.5,2.5)*tailTime*tailTime,gravity*tailTime*tailTime-4.*tailTime);
        vec2 streak=tail-head;
        float u=clamp(dot(delta,streak)/max(dot(streak,streak),.0001),0.,1.);
        vec2 off=delta-u*streak;
        float ds=dot(off,off);
        if(ds>18.)continue;
        float opacity=(1.-smoothstep(life*.43,life,t))*(.6+.4*r);
        float flicker=.86+.14*cos(t*(14.+13.*j)+53.*r);
        float d2=dot(delta,delta);
        float core=exp(-d2/(.43+.64*r));
        float blur=exp(-d2/5.2);
        float plume=(1.-u)*(exp(-ds/(.31+.21*j))+.15*exp(-ds/3.5));
        vec3 hue=mix(color,gold,.34*smoothstep(.25,1.4,t));
        if(mod(k,8.)<1.)hue=vec3(1.,.89,.67);
        vec3 point=mix(hue,vec3(1.),.24)*(.94*core+.135*blur);
        sum+=opacity*flicker*(point+(.39+.32*r)*plume*hue);
    }
    return sum;
}
void main() {
    vec2 q=qt_TexCoord0*vec2(128.,144.)-vec2(64.);
    float mask=aperture(pane.xy+q);
    if(mask<.003) {fragColor=vec4(0.);return;}
    float t=burst.x-.91;
    vec3 light;
    if(t<0.) light=ascent(q,t,burst.z);
    else light=shell(q,t,burst.y,burst.z,burst.w);
    float edge=1.-smoothstep(57.,64.,max(abs(q.x),abs(q.y-8.)-8.));
    vec3 rgb=(1.-exp(-light*1.38))*mask*edge*(1.-.52*clamp(pane.w,0.,1.));
    // Mostly additive at dusk, with a little opacity so colours hold over bright skies.
    fragColor=vec4(rgb,.46*max(max(rgb.r,rgb.g),rgb.b))*qt_Opacity;
}
