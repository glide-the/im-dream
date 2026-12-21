// [Sync] 2026-12-19: Preserve clock rotation around a numeric SVG pivot without forwarding RN-only DOM attributes.
// [Input] Production native SVG leaves and the installed react-native-svg Web renderer.
// [Output] Original SVG geometry with native accessible=false represented by aria-hidden.
// [Pos] Provider-free browser boundary; no application icon or third-party source changes.
import {forwardRef,type ComponentProps,type ComponentRef} from 'react';
import WebSvg,{Line as WebLine} from 'react-native-svg/lib/module/elements.web.js';
export * from 'react-native-svg/lib/module/elements.web.js';
type Props=ComponentProps<typeof WebSvg>&{accessible?:boolean};
export const Svg=forwardRef<ComponentRef<typeof WebSvg>,Props>(({accessible,...props},ref)=><WebSvg {...props} aria-hidden={accessible===false?true:props['aria-hidden']} ref={ref}/>);
export default Svg;

// The Web implementation forwards "transform-origin" as a React prop. Express
// the same rotation using SVG user coordinates for the native clock hands.
export const Line=forwardRef<ComponentRef<typeof WebLine>,ComponentProps<typeof WebLine>>((props,ref)=>{
  const {rotation,origin,...line}=props;
  if(typeof rotation==='number'&&typeof origin==='string'&&line.transform==null){
    return <WebLine {...line} transform={`rotate(${rotation} ${origin.replace(',', ' ')})`} ref={ref}/>;
  }
  return <WebLine {...props} ref={ref}/>;
});
