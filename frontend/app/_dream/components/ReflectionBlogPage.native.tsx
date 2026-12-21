// [Sync] 2026-12-19: reserve vertical touch input on the resize grip from touch-down, leaving the text scrollable.
// [Sync] 2026-12-19: defer outer reader positioning until split measurement settles and the handle is released.
// [Sync] 2026-12-19: Return to the presenting list and keep split resizing independent of the iOS edge gesture.
// [Sync] 2026-12-18: keep detail controls and a scrollable body at every stop, with one evidence passage and named confidence.
// [Sync] 2026-12-18: show a light source-aware reader header and scroll long notices separately from the detail handle.
// [Sync] 2026-11-01: handle-only drag shares bounded detail height and snap stops with narrow Web; content scrolling stays independent.
// [Input] Original saved report, frozen sources, account timezone and shared report selection.
// [Output] Native report reading with section/result navigation, original source counts and save recovery.
// [Pos] Presentation reused by native Reflections and Timeline; it neither creates nor resumes a task.
// [Sync] 2026-10-29: keep original content, sources and confidence; only the Notion link list is bounded as in Web.
// [Sync] 2026-11-01: open report links through the shared system-browser action with the original error feedback.
// [Sync] 2026-11-03: allocate list/detail from the same measured reading height; keep fixed controls outside the flexible body scroller.
// [Sync] 2026-11-03: expose the existing body scroller identifier for native frame and content-reachability acceptance.
import NativeBackView from '../../../src/components/NativeBackView.native';
import {useEffect,useMemo,useRef,useState} from 'react';
import {PanResponder,Platform,Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import {openExternalLink} from '../../../src/platform/externalLinks.native';
import {useTranslation} from 'react-i18next';
import useInkColors from '../../../src/components/useInkColors.native';
import {getDateLocale} from '../i18n';
import type {ReflectionSectionKey} from '../api/reflectionsApi';
import type {AnalysisReport} from './reflectionHistory';
import useReflectionReport from '../hooks/useReflectionReport';
import useReflectionDetailSheet from '../hooks/useReflectionDetailSheet';
export interface NativeReflectionBlogProps {active?:boolean;report:AnalysisReport;timezone:string;initialSection?:ReflectionSectionKey|null;onBack:()=>void;backLabel?:string;saveError?:string;saving?:boolean;onRetrySave?:()=>void;openLink?:(url:string)=>Promise<unknown>}
export default function ReflectionBlogPage({active=true,report,timezone,initialSection,onBack,backLabel,saveError,saving,onRetrySave,openLink=openExternalLink}:NativeReflectionBlogProps) {
  const {t,i18n}=useTranslation(),c=useInkColors(),dateLocale=getDateLocale(i18n.language),zh=dateLocale.startsWith('zh');
  const r=useReflectionReport(report,initialSection),[sourcesOpen,setSourcesOpen]=useState(false),[linkError,setLinkError]=useState(false);
  const date=new Date(report.timestamp),fullDate=date.toLocaleDateString(dateLocale,{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:timezone});
  const shortDate=date.toLocaleDateString(dateLocale,{month:'short',day:'numeric',timeZone:timezone});
  const text={color:c['color-text-primary']},muted={color:c['color-text-muted']};
  const button={...s.button,borderColor:c['color-border-paper']};
  const selected=r.selectedItem;
  const sheet=useReflectionDetailSheet(),readingHeight=useRef(0),[measuredHeight,setMeasuredHeight]=useState(0);
  const fixedSplit=Boolean(selected)&&measuredHeight>0,detailHeight=measuredHeight*sheet.fraction,listHeight=measuredHeight-detailHeight;
  const reader=useRef<ScrollView>(null);
  const dragging=useRef(false);
  const {fontScale}=useWindowDimensions();
  const [viewport,setViewport]=useState(0),[readingTop,setReadingTop]=useState(0);
  const [headerHeight,setHeaderHeight]=useState(minTarget+2*s.header.paddingVertical);
  const [playerHeight,setPlayerHeight]=useState(minTarget+2*s.player.padding);
  const [resizing,setResizing]=useState(false);
  // The smallest stop must still leave room for a line of text and a scroll gesture.
  const minBody=Math.max(minTarget,Math.ceil(s.body.lineHeight*fontScale)+s.list.padding);
  const minReadingHeight=selected
    ? Math.ceil((minTarget+headerHeight+playerHeight+minBody+StyleSheet.hairlineWidth)*100/sheet.minPercent)
    : 2*minTarget;
  useEffect(()=>{
    if(!fixedSplit||!viewport||resizing||measuredHeight<minReadingHeight)return;
    // A late layout event can coincide with touch-down, before the resizing render.
    // Scrolling the ancestor then would transfer the active handle gesture to it.
    const y=Math.min(readingTop+listHeight,Math.max(0,readingTop+measuredHeight-viewport));
    const frame=requestAnimationFrame(()=>{
      if(!dragging.current)reader.current?.scrollTo({y,animated:false});
    });
    return ()=>cancelAnimationFrame(frame);
  },[fixedSplit,readingTop,measuredHeight,minReadingHeight,listHeight,viewport,resizing]);
  const {begin,move,finish}=sheet;
  const pan=useMemo(()=>PanResponder.create({
    onStartShouldSetPanResponder:()=>true,
    onPanResponderGrant:event=>{dragging.current=true;setResizing(true);begin(event.nativeEvent.pageY,readingHeight.current);},
    onPanResponderMove:(_event,gesture)=>move(gesture.moveY),
    onPanResponderRelease:()=>{dragging.current=false;setResizing(false);finish();},
    onPanResponderTerminate:()=>{dragging.current=false;setResizing(false);finish(true);},
    onPanResponderTerminationRequest:()=>true,
  }),[begin,move,finish]);
  const open=async(url:string)=>{setLinkError(false);try{if(!url.startsWith('https://'))throw Error('REFLECTION_LINK_INVALID');await openLink(url);}catch{setLinkError(true);}};
  return <NativeBackView route={active&&(Platform.OS==='android'||!resizing)?`report:${report.id}`:null} onBack={onBack}>
    <ScrollView ref={reader} scrollEnabled={!fixedSplit||!resizing} testID="reflection-reader" style={[s.fill,{backgroundColor:c['color-bg-app']}]}
    contentContainerStyle={{flexGrow:1}} onLayout={event=>setViewport(event.nativeEvent.layout.height)}
    accessibilityLabel={t('analysis.history.report')}>
    <View style={[s.header,{borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:c['color-border-paper'],backgroundColor:c['color-bg-paper']}]}>
      <Pressable accessibilityRole="button" style={s.back} onPress={onBack}>
        <Text style={text}>← {backLabel??t('analysis.pastReflections')}</Text>
      </Pressable>
      <Text accessibilityRole="header" accessibilityLabel={`${t('analysis.history.report')} · ${fullDate}`}
        style={[text,{flex:1,fontWeight:'600',fontSize:16}]}>{t('analysis.history.report')} · {shortDate}</Text>
    </View>
    <ScrollView nestedScrollEnabled style={{flexGrow:0,flexShrink:0,maxHeight:viewport*0.3}} contentContainerStyle={{paddingTop:8}}>
    {saveError?<View style={s.notice}><Text accessibilityRole="alert" style={{color:c['color-state-error']}}>{saveError}</Text>{onRetrySave?<Pressable accessibilityRole="button" disabled={saving} style={button} onPress={onRetrySave}><Text style={text}>{zh?'重试保存':'Retry save'}</Text></Pressable>:null}</View>:null}
    {!!report.failedSections?.length?<Text accessibilityLiveRegion="polite" style={[s.notice,{color:c['color-state-error']}]}>{zh?'部分章节未完成：':'Some sections did not complete: '}{report.failedSections.map(section=>t(`analysis.papers.${section}.title`)).join('、')}.</Text>:null}
    <View style={s.sources} accessibilityLabel={zh?'本次分析来源':'Analysis sources'}>
      <Text style={muted}>{zh?`日记范围 · ${report.analysisContent?.diary_session_ids?.length??report.stats.entries} 篇`:`Diary scope · ${report.analysisContent?.diary_session_ids?.length??report.stats.entries} entries`}</Text>
      {report.analysisContent?.agent?<Text style={muted}>{zh?'分析 Agent：':'Analysis Agent: '}{report.analysisContent.agent.agent_name}</Text>:null}
      {report.analysisContent?.notion?<View><Pressable accessibilityRole="button" accessibilityState={{expanded:sourcesOpen}} onPress={()=>setSourcesOpen(value=>!value)} style={s.sourceAction}><Text style={text}>{zh?`Notion · 已读取 ${report.analysisContent.notion.pages.length} 个页面`:`Notion · Pages read: ${report.analysisContent.notion.pages.length}`}</Text></Pressable>
        {sourcesOpen?<View>{report.analysisContent.notion.pages.map(page=>page.url?<Pressable key={page.page_id} accessibilityRole="link" onPress={()=>void open(page.url!)} style={s.sourceAction}><Text style={{color:c['color-action-link']}}>{page.title||(zh?'未命名页面':'Untitled page')}</Text></Pressable>:<Text key={page.page_id} style={muted}>{page.title||(zh?'未命名页面':'Untitled page')}</Text>)}</View>:null}
      </View>:null}
      {linkError?<Text accessibilityRole="alert" style={{color:c['color-state-error']}}>{zh?'链接暂时无法打开，可再次点击。':'The link could not be opened. Try again.'}</Text>:null}
    </View>
    <View style={[s.cover,{borderColor:c['color-border-paper']}]}><View style={[s.date,{backgroundColor:c['color-text-primary']}]}><Text style={{color:c['color-bg-paper'],letterSpacing:3}}>{date.toLocaleDateString('en',{month:'short',timeZone:timezone}).toUpperCase()}</Text><Text style={{color:c['color-bg-paper'],fontFamily:serif,fontSize:36}}>{date.toLocaleDateString('en',{day:'numeric',timeZone:timezone})}</Text><Text style={{color:c['color-bg-paper']}}>{date.toLocaleDateString('en',{year:'numeric',timeZone:timezone})}</Text></View>
      <View style={{flex:1,gap:8}}><Text style={[s.heading,text]}>{fullDate}</Text><Text style={muted}>{t('analysis.statsLabels.daysCount',{count:report.stats.days||0})} · {t('analysis.statsLabels.entriesCount',{count:report.stats.entries||0})} · {t('analysis.statsLabels.wordsCount',{value:(report.stats.words||0).toLocaleString()})}</Text></View></View>
    </ScrollView>
    <View accessibilityRole="tablist" style={s.tabs}>{r.blogSections.map(section=><Pressable key={section.key} accessibilityRole="tab" accessibilityLabel={t(`analysis.papers.${section.key}.title`)} accessibilityState={{selected:r.activeSection===section.key}} onPress={()=>r.handleSectionChange(section.key)} style={[s.tab,{borderBottomColor:r.activeSection===section.key?c['color-text-primary']:'transparent'}]}><Text style={text}>{section.icon} {t(`analysis.papers.${section.key}.title`)} ({section.items.length})</Text></Pressable>)}</View>
    <View style={{flexGrow:1,flexShrink:0,flexBasis:0,minHeight:minReadingHeight}} onLayout={event=>{
      const {height,y}=event.nativeEvent.layout;
      readingHeight.current=height;
      setMeasuredHeight(height);
      setReadingTop(y);
    }}>
    <ScrollView nestedScrollEnabled style={[s.fill,fixedSplit?[s.fixedHeight,{height:listHeight,flexBasis:listHeight}]:null]} contentContainerStyle={s.list}>
      {r.activeItems.map((item,index)=><Pressable key={index} accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{selected:r.selectedItemIdx===index}} onPress={()=>r.setSelectedItemIdx(r.selectedItemIdx===index?null:index)} style={[s.result,{borderColor:c['color-border-paper'],backgroundColor:r.selectedItemIdx===index?c['color-bg-hover']:c['color-bg-paper']}]}>
        <Text style={muted}>{String(index+1).padStart(2,'0')}</Text><Text style={[s.heading,text,{flex:1}]}>{item.title}</Text><Text style={muted}>›</Text>
      </Pressable>)}
    </ScrollView>
    {selected?<View testID="reflection-detail" style={[s.fill,fixedSplit?[s.fixedHeight,{height:detailHeight,flexBasis:detailHeight}]:null,{borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:c['color-border-paper']}]}>
      <View {...pan.panHandlers} accessible accessibilityRole="adjustable" accessibilityLabel={t('analysis.detailResize.label')} accessibilityHint={t('analysis.detailResize.hint')} aria-valuemin={sheet.minPercent} aria-valuemax={sheet.maxPercent} aria-valuenow={Math.round(sheet.fraction*100)} accessibilityActions={[{name:'increment'},{name:'decrement'}]} onAccessibilityAction={event=>sheet.adjust(event.nativeEvent.actionName==='increment'?'up':'down')} style={gripStyle}>
        <View style={{width:36,height:4,borderRadius:2,backgroundColor:c['color-text-muted']}}/>
      </View>
      <View style={s.header} onLayout={event=>setHeaderHeight(event.nativeEvent.layout.height)}><Text style={[muted,{flex:1}]}>{t(`analysis.papers.${r.activeSection}.title`)} · {r.selectedItemIdx!+1} / {r.activeItems.length}</Text><Pressable accessibilityRole="button" accessibilityLabel={t('chat.history.close')} style={button} onPress={()=>r.setSelectedItemIdx(null)}><Text style={text}>×</Text></Pressable></View>
      <ScrollView key={`${r.activeSection}-${selected.id??r.selectedItemIdx}`} nestedScrollEnabled testID="reflection-detail-body" style={s.fill} contentContainerStyle={s.list} accessibilityLabel={selected.title}><Text style={[s.heading,text]}>{selected.title}</Text><Text selectable style={[s.body,{color:c['color-text-body']}]}>{r.activeSectionObj?.kind==='trait'?selected.evidence:selected.description}</Text>
        {r.activeSectionObj?.kind==='trait'?<View aria-hidden style={s.row}>
          {[1,2,3,4,5].map(index=><View key={index} style={{height:3,flex:1,backgroundColor:index<=r.cfill(selected.confidence)?c['color-text-muted']:c['color-border-paper']}}/>)}
        </View>:null}
        {selected.confidence?<Text style={{color:c['color-text-secondary']}}>{t(`analysis.confidence.${selected.confidence}`)}</Text>:null}
        <View style={[s.related,{borderColor:c['color-border-paper']}]}>
          <Text accessibilityRole="header" style={{color:c['color-text-secondary'],fontWeight:'600'}}>{t('analysis.relatedNotes.title')}</Text>
          <Text style={{color:c['color-text-secondary']}}>{t('analysis.relatedNotes.placeholder')}</Text>
        </View>
      </ScrollView>
      <View onLayout={event=>setPlayerHeight(event.nativeEvent.layout.height)} style={[s.player,{backgroundColor:c['color-bg-paper'],borderTopColor:c['color-border-paper']}]}><Text numberOfLines={1} style={[text,{flex:1,fontFamily:serif}]}>{selected.title}</Text><Pressable accessibilityRole="button" accessibilityLabel={zh?'上一条':'Previous result'} disabled={r.selectedItemIdx===0} onPress={r.goToPrev} style={[button,{opacity:r.selectedItemIdx===0?0.4:1}]}><Text style={text}>◀</Text></Pressable><Text style={[muted,{flexShrink:1,textAlign:'center'}]}>{r.selectedItemIdx!+1}/{r.activeItems.length}</Text><Pressable accessibilityRole="button" accessibilityLabel={zh?'下一条':'Next result'} disabled={r.selectedItemIdx===r.activeItems.length-1} onPress={r.goToNext} style={[button,{opacity:r.selectedItemIdx===r.activeItems.length-1?0.4:1}]}><Text style={text}>▶</Text></Pressable></View>
    </View>:null}
    </View>
    </ScrollView>
  </NativeBackView>;
}
const minTarget=44;
// RN Web decides whether to pan the ancestor before the scrollEnabled update reaches it.
const gripStyle={minHeight:minTarget,flexShrink:0,alignItems:'center',justifyContent:'center',touchAction:'none'} as const;
const serif=Platform.OS==='ios'?'Georgia':'serif';
const s=StyleSheet.create({
  back:{minHeight:44,minWidth:44,maxWidth:'45%',justifyContent:'center'},
  sourceAction:{minHeight:44,paddingVertical:8,justifyContent:'center'},fill:{flex:1,minHeight:0},fixedHeight:{flex:0,flexGrow:0,flexShrink:0},header:{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16,paddingVertical:8,flexShrink:0},notice:{padding:12,gap:8},sources:{paddingHorizontal:16,paddingBottom:10,gap:6,flexShrink:0},cover:{padding:16,gap:16,flexDirection:'row',alignItems:'center',borderBottomWidth:StyleSheet.hairlineWidth},date:{minWidth:76,maxWidth:'45%',borderRadius:12,alignItems:'center',padding:10,gap:3},heading:{fontFamily:serif,fontStyle:'italic',fontSize:18},tabs:{flexDirection:'row',flexWrap:'wrap',paddingHorizontal:12,flexShrink:0},tab:{minHeight:44,maxWidth:'100%',padding:10,borderBottomWidth:2},list:{padding:16,gap:12,paddingBottom:24},result:{padding:14,gap:12,flexDirection:'row',alignItems:'center',borderWidth:StyleSheet.hairlineWidth,borderRadius:10},body:{fontSize:14,lineHeight:25},row:{flexDirection:'row',gap:4},related:{paddingTop:14,gap:8,borderTopWidth:StyleSheet.hairlineWidth},player:{flexDirection:'row',alignItems:'center',gap:8,padding:10,borderTopWidth:StyleSheet.hairlineWidth,flexShrink:0},button:{minHeight:minTarget,minWidth:minTarget,paddingHorizontal:10,paddingVertical:10,justifyContent:'center',alignItems:'center',borderRadius:22,borderWidth:StyleSheet.hairlineWidth}});
