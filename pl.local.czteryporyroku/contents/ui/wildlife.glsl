// Coordinates are measured inside each pane in the cabin's 1672x941 space.
// Keep the animal behind water, ice, precipitation, and the window frame.
float bank(float x) { return 353.+.135*x+2.7*sin(.024*x); }
float printMask(vec2 p,float kind) {
    if(kind<1.5) {
        p.x=abs(p.x)-1.0;
        return 1.-smoothstep(.42,1.3,length(p*vec2(1.05,.44)));
    }
    float toes=length(vec2(abs(p.x)-1.13,p.y-.85));
    return max(1.-smoothstep(.77,1.67,length(p+vec2(0.,.66))),1.-smoothstep(.35,1.,toes));
}
vec4 visitor(vec2 coord,bool rightPane,vec3 land,float dayLight,float dark,float clouds,float snow) {
    float tag=animal.x;
    vec4 result=vec4(0.);
    if(!rightPane && trail.z>0. && abs(coord.y-bank(coord.x))<10.) {
        float stepSize=trail.x<1.5?23.8975:30.975;
        float id=floor((coord.x+55.)/stepSize+.5);
        float px=id*stepSize-55.;
        vec2 d=coord-vec2(px,bank(px)+mix(-2.,2.,mod(id,2.)));
        float weight=trail.z*smoothstep(px+12.,px+20.,trail.y);
        float mark=printMask(d.yx*.88,trail.x);
        float lip=printMask(d.yx+vec2(.8,.3),trail.x);
        float opacity=weight*max(.78*mark,.36*lip);
        vec3 pigment=mix(vec3(.86,.934,1.),vec3(.132,.195,.255),mark);
        pigment*=.49+.51*dayLight-.24*dark;
        result=vec4(pigment*opacity,opacity);
    }
    if(tag<0. || (tag>=72.)!=rightPane)return result;
    vec2 anchor=animal.zw;
    vec2 origin=rightPane?vec2(80.,112.):vec2(80.,144.);
    if(rightPane && (tag>=112. || (tag>=88. && tag<96.))) {
        // Match the exact branch pose used by the landscape, including snow load.
        vec2 at=vec2(.5+.5*anchor.x/417.,(3.+505.*anchor.y/421.)/2048.);
        anchor-=(canopySample(at,limb)-at)*vec2(834.,1707.4);
    }
    vec2 d=coord-anchor;
    float shade=0.;
    float terrain=bank(coord.x);
    if(!rightPane){
        vec2 shadow=vec2(d.x/31.,(coord.y-terrain+1.)/4.7);
        shade=.38*exp(-dot(shadow,shadow));
        result=vec4(result.rgb*(1.-shade),mix(result.a,1.,shade));
    }
    vec2 st=d/animal.y+origin;
    if(min(st.x,st.y)<1.9 || max(st.x,st.y)>158.1)return result;
    vec2 cell=vec2(mod(tag,8.),floor(tag/8.));
    vec2 texel=vec2(1./1280.,1./2560.);
    vec2 sampleAt=(cell*160.+st)*texel;
    vec2 dUV=texel*(.25/animal.y);
    vec4 coat=.25*(texture(fauna,sampleAt+dUV)+texture(fauna,sampleAt-dUV)
        +texture(fauna,sampleAt+vec2(-dUV.x,dUV.y))+texture(fauna,sampleAt+vec2(dUV.x,-dUV.y)));
    if(coat.a<.004)return result;
    if(!rightPane) {
        // Uneven ground and foreground grass cover the lowest part of the legs.
        float grass=cloudField(coord*vec2(.44,.09));
        float foliage=smoothstep(.03,.20,land.g-land.b);
        float grassLine=terrain-mix(10.+9.*foliage,4.,snow)*grass;
        coat*=1.-smoothstep(grassLine-1.6,grassLine+2.4,coord.y);
    }
    vec3 rgb=coat.rgb/max(coat.a,.001);
    float luma=dot(rgb,vec3(.25,.62,.13));
    vec3 tint=mix(vec3(.66,.62,.65),vec3(1.,.992,.98),dayLight);
    tint=mix(tint,vec3(.32,.43,.65),dark);
    rgb=mix(rgb,vec3(luma),.13+.14*clouds+.16*dark);
    rgb=rgb*tint*(1.-.15*clouds)+vec3(.012,.017,.024);
    if(tag>=96.)rgb+=vec3(.061,.069,.092)*dark;
    return vec4(rgb*coat.a,coat.a)+(1.-coat.a)*result;
}
