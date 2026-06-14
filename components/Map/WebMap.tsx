import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

export type MapMsg =
  | { type: 'userLocation'; lat: number; lng: number; zoom?: number }
  | { type: 'driverLocation'; lat: number; lng: number }
  | { type: 'addDriver'; id: string; lat: number; lng: number }
  | { type: 'clearDrivers' }
  | { type: 'origin'; lat: number; lng: number }
  | { type: 'destination'; lat: number; lng: number }
  | { type: 'route'; coords: [number, number][]; fit?: boolean; bottomPad?: number }
  | { type: 'animateTo'; lat: number; lng: number; zoom?: number }
  | { type: 'toggleStyle'; isDark: boolean }
  | { type: 'clearRoute' };

export type WebMapHandle = { send: (msg: MapMsg) => void };

type Props = {
  style?: object;
  initialLat?: number;
  initialLng?: number;
  initialZoom?: number;
  isDark?: boolean;
  onReady?: () => void;
};

const WebMap = forwardRef<WebMapHandle, Props>(
  (
    {
      style,
      initialLat = 33.5731,
      initialLng = -7.5898,
      initialZoom = 13,
      isDark = true,
      onReady,
    },
    ref
  ) => {
    const wvRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
      send: (msg: MapMsg) => {
        wvRef.current?.injectJavaScript(
          `window.receive&&window.receive(${JSON.stringify(msg)});true;`
        );
      },
    }));

    const onMessage = (e: WebViewMessageEvent) => {
      try {
        const d = JSON.parse(e.nativeEvent.data);
        if (d.type === 'ready') onReady?.();
      } catch {}
    };

    return (
      <WebView
        ref={wvRef}
        style={[styles.fill, style]}
        source={{
          html: getHTML(initialLat, initialLng, initialZoom, isDark),
          baseUrl: 'https://localhost',
        }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        onMessage={onMessage}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      />
    );
  }
);

WebMap.displayName = 'WebMap';
export default WebMap;

const styles = StyleSheet.create({ fill: { flex: 1 } });

function getHTML(lat: number, lng: number, zoom: number, dark: boolean): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{width:100%;height:100%;background:#1d1d1d}
.leaflet-control-attribution,.leaflet-control-zoom{display:none!important}

/* Blue Google-style user dot */
.ul{width:56px;height:56px;position:relative}
.ul-r{position:absolute;inset:0;border-radius:50%;background:rgba(66,133,244,.15);border:2px solid rgba(66,133,244,.4);animation:pulse 2s ease-out infinite}
.ul-d{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:18px;height:18px;border-radius:50%;background:#4285F4;border:3px solid #fff;box-shadow:0 0 0 5px rgba(66,133,244,.2),0 2px 10px rgba(0,0,0,.4)}
@keyframes pulse{0%{transform:scale(.3);opacity:1}100%{transform:scale(2.4);opacity:0}}

/* Single driver (tracking) */
.dr{width:46px;height:46px;border-radius:50%;background:#00D563;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 16px rgba(0,213,99,.55)}

/* Multi-driver markers (search screen) */
.dr-sm{width:36px;height:36px;border-radius:50%;background:#1C1C2E;border:2.5px solid #00D563;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.5)}

/* Pin markers A / B */
.pin{position:relative;display:flex;flex-direction:column;align-items:center}
.pc{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #fff;font-size:15px;font-weight:900;box-shadow:0 3px 14px rgba(0,0,0,.5)}
.pl{position:absolute;top:-26px;left:50%;transform:translateX(-50%);background:rgba(15,15,20,.92);color:#fff;font-size:10px;padding:3px 7px;border-radius:5px;white-space:nowrap;font-family:sans-serif;font-weight:700;border:1px solid rgba(255,255,255,.1)}
.pg{background:#00D563}
.pr{background:#FF4466}
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var DK_BASE='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
var DK_REF='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
var LIGHT='https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

var map=L.map('map',{zoomControl:false,attributionControl:false}).setView([${lat},${lng}],${zoom});
var dkBase=L.tileLayer(DK_BASE,{maxNativeZoom:16,maxZoom:20});
var dkRef=L.tileLayer(DK_REF,{maxNativeZoom:16,maxZoom:20});
var ltL=L.tileLayer(LIGHT,{maxZoom:20});
var dk=${dark};

function applyStyle(){
  if(dk){
    if(map.hasLayer(ltL))map.removeLayer(ltL);
    if(!map.hasLayer(dkBase))dkBase.addTo(map);
    if(!map.hasLayer(dkRef))dkRef.addTo(map);
  } else {
    if(map.hasLayer(dkBase))map.removeLayer(dkBase);
    if(map.hasLayer(dkRef))map.removeLayer(dkRef);
    if(!map.hasLayer(ltL))ltL.addTo(map);
  }
}
applyStyle();

var uM=null,drM=null,oM=null,dstM=null,rL=null;
var driverMarkers={};

function ic(h,s,a){return L.divIcon({className:'',html:h,iconSize:s,iconAnchor:a||[s[0]/2,s[1]/2]});}

var H={
  userLocation:function(d){
    if(uM)map.removeLayer(uM);
    uM=L.marker([d.lat,d.lng],{icon:ic('<div class="ul"><div class="ul-r"></div><div class="ul-d"></div></div>',[56,56])}).addTo(map);
    map.setView([d.lat,d.lng],d.zoom||15,{animate:true,duration:.8});
  },
  driverLocation:function(d){
    if(drM)drM.setLatLng([d.lat,d.lng]);
    else drM=L.marker([d.lat,d.lng],{icon:ic('<div class="dr">🚗</div>',[46,46])}).addTo(map);
  },
  addDriver:function(d){
    if(driverMarkers[d.id])driverMarkers[d.id].setLatLng([d.lat,d.lng]);
    else driverMarkers[d.id]=L.marker([d.lat,d.lng],{icon:ic('<div class="dr-sm">🚗</div>',[36,36])}).addTo(map);
  },
  clearDrivers:function(){
    Object.keys(driverMarkers).forEach(function(k){map.removeLayer(driverMarkers[k]);});
    driverMarkers={};
  },
  origin:function(d){
    if(oM)map.removeLayer(oM);
    oM=L.marker([d.lat,d.lng],{icon:ic('<div class="pin"><div class="pc pg"><span class="pl">Pickup</span>A</div></div>',[36,56],[18,36])}).addTo(map);
  },
  destination:function(d){
    if(dstM)map.removeLayer(dstM);
    dstM=L.marker([d.lat,d.lng],{icon:ic('<div class="pin"><div class="pc pr"><span class="pl">Drop-off</span>B</div></div>',[36,56],[18,36])}).addTo(map);
  },
  route:function(d){
    if(rL)map.removeLayer(rL);
    rL=L.polyline(d.coords,{color:'#00D563',weight:5,opacity:.92,lineJoin:'round',lineCap:'round'}).addTo(map);
    if(d.fit){
      var bp=d.bottomPad||60;
      map.fitBounds(rL.getBounds(),{paddingTopLeft:[40,60],paddingBottomRight:[40,bp]});
    }
  },
  animateTo:function(d){map.setView([d.lat,d.lng],d.zoom||map.getZoom(),{animate:true,duration:.8});},
  toggleStyle:function(d){dk=d.isDark;applyStyle();},
  clearRoute:function(){
    if(rL){map.removeLayer(rL);rL=null;}
    if(oM){map.removeLayer(oM);oM=null;}
    if(dstM){map.removeLayer(dstM);dstM=null;}
  }
};

window.receive=function(d){try{if(H[d.type])H[d.type](d);}catch(e){}};
window.addEventListener('message',function(e){try{var d=JSON.parse(e.data);if(H[d.type])H[d.type](d);}catch(e){}});
document.addEventListener('message',function(e){try{var d=JSON.parse(e.data);if(H[d.type])H[d.type](d);}catch(e){}});
setTimeout(function(){try{window.ReactNativeWebView.postMessage(JSON.stringify({type:'ready'}));}catch(e){}},600);
</script>
</body>
</html>`;
}
