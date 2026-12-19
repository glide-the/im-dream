// [Sync] 2026-12-20: Fit only the iOS wordmark on one line and leave room for the default diagnostics control.
// [Sync] 2026-12-20: Wrap the About title below Back when the scaled labels exceed the header width.
// [Sync] 2026-12-19: Handle native back only while About is visible and diagnostics is closed.
// [Sync] 2026-12-19: Open each named repository through the system handler and keep retries local to its row.
// [Sync] 2026-12-19: Use the shared localized project introduction in the original scroll view.
// [Sync] 2026-12-19: Render the shared development history in the existing About scroll view.
// [Sync] 2026-12-19: Render the same two-line credit as the Web About page.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Input] Shared About content, ordered repositories and the system link handler.
// [Sync] 2026-11-03: pass actual settings visibility to diagnostics so hidden retained pages release CPU sampling.
// [Output] Native project/creator/timeline/links page with the original serif headings and system body font.
// [Pos] Settings About destination; no backend or model lifecycle changes.
// [Sync] 2026-11-01: route links through the shared system-browser action and recover synchronous failures.
// [Sync] 2026-11-01: open the same read-only startup diagnostics leaf used before authentication.
import { BRAND_NAME } from '../constants/brand';
import {useState} from 'react';
import {Keyboard,Platform,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import RuntimeDiagnostics from '../../../src/components/RuntimeDiagnostics.native';
import {openExternalLink} from '../../../src/platform/externalLinks.native';
import {useTranslation} from 'react-i18next';
import Svg,{Path} from 'react-native-svg';
import NativeBackView from '../../../src/components/NativeBackView.native';
import InkLabel from '../../../src/components/InkLabel.native';
import useInkColors from '../../../src/components/useInkColors.native';
import {ABOUT_CREATOR,developmentTimeline,ABOUT_REPOSITORIES,GITHUB_MARK_PATH,ABOUT_SUMMARY,ABOUT_DESCRIPTION} from './aboutPresentation';

type OpenLink = (url:string)=>Promise<unknown>;

function RepositoryLink({repository,openLink}:{
  repository:(typeof ABOUT_REPOSITORIES)[number];
  openLink:OpenLink;
}) {
  const {i18n}=useTranslation();
  const colors=useInkColors();
  const [status,setStatus]=useState<'idle'|'opening'|'failed'>('idle');
  const {name,url}=repository;
  const open=async()=>{
    setStatus('opening');
    try {
      await openLink(url);
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  };
  return <View style={{borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:colors['color-border-paper']}}>
    <Pressable accessibilityRole="link" accessibilityLabel={name} onPress={open}
      disabled={status==='opening'} aria-busy={status==='opening'}
      style={({pressed})=>[styles.link,pressed && {backgroundColor:colors['color-bg-hover']}]}>
      <Svg width={18} height={18} viewBox="0 0 16 16" fill={colors['color-text-primary']} accessible={false}>
        <Path d={GITHUB_MARK_PATH}/>
      </Svg>
      <Text style={[styles.linkName,{color:colors['color-text-primary']}]}>{name}</Text>
      <Text aria-hidden style={{color:colors['color-text-secondary'],fontSize:18}}>↗</Text>
    </Pressable>
    {status==='failed' && <Text accessibilityRole="alert" style={[styles.linkError,{color:colors['color-state-error']}]}>
      {i18n.language.startsWith('zh')?'链接暂时无法打开，点按仓库名重试。':'The link could not be opened. Tap the repository name to retry.'}
    </Text>}
  </View>;
}

export default function AboutView({onBack,openLink=openExternalLink,active=true}:{onBack:()=>void;openLink?:OpenLink;active?:boolean}) {
  const {t,i18n}=useTranslation(),c=useInkColors(),text={color:c['color-text-primary']},secondary={color:c['color-text-secondary']};
  const locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const [diagnostics,setDiagnostics]=useState(false);
  if(diagnostics)return <RuntimeDiagnostics active={active} onBack={()=>setDiagnostics(false)}/>;
  const heading=(label:string)=><Text accessibilityRole="header" style={[styles.heading,text]}>{label}</Text>;
  return <NativeBackView route={active?'settings-about':null} onBack={onBack} style={[styles.fill,{backgroundColor:c['color-bg-app']}]}>
    <View style={styles.header}><Pressable accessibilityRole="button" onPress={onBack} style={styles.button}><InkLabel style={text}>{t('settings.workspace.preferences.back')}</InkLabel></Pressable><InkLabel accessibilityRole="header" style={[text,styles.title]}>{t('settings.workspace.navigation.about')}</InkLabel></View>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.intro}>
        <Text
          accessibilityRole="header"
          numberOfLines={Platform.OS === 'ios' ? 1 : undefined}
          adjustsFontSizeToFit={Platform.OS === 'ios'}
          style={[styles.brand, text]}
        >{BRAND_NAME}</Text>
        <Text style={[styles.summary, secondary]}>{ABOUT_SUMMARY}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={()=>{Keyboard.dismiss();setDiagnostics(true);}} style={styles.button}><InkLabel style={text}>开发者控制页</InkLabel></Pressable>
      <View style={styles.section}>
        {heading('About the Project')}
        {ABOUT_DESCRIPTION[locale].map(paragraph=>(
          <Text key={paragraph} style={[styles.body,{color:c['color-text-body']}]}>{paragraph}</Text>
        ))}
      </View>
      <View style={styles.section}>
        {heading('The Team')}
        <View style={[styles.card,{backgroundColor:c['color-bg-paper'],borderColor:c['color-border-paper']}]}>
          <Text style={[styles.member,text]}>{ABOUT_CREATOR.name}</Text>
          <Text style={[styles.role,secondary]}>{ABOUT_CREATOR.role}</Text>
        </View>
      </View>
      <View style={styles.section}>
        {heading('Development Timeline')}
        {developmentTimeline.map(group=>(
          <View key={group.en} style={styles.section}>
            <Text accessibilityRole="header" style={[styles.member,text]}>{group[locale]}</Text>
            <View style={[styles.timeline,{borderLeftColor:c['color-border-paper']}]}>
              {group.items.map(item=>{
                const [title,description]=item[locale];
                return <View key={item.en[0]} style={styles.release}>
                  <View style={[styles.dot,{backgroundColor:c['color-text-primary'],borderColor:c['color-bg-app']}]}/>
                  <Text accessibilityRole="header" style={[styles.milestone,text]}>{title}</Text>
                  <Text style={[styles.body,secondary]}>{description}</Text>
                  {item.reference ? <Text style={[styles.date,secondary]}>{item.reference}</Text> : null}
                </View>;
              })}
            </View>
          </View>
        ))}
      </View>
      <View style={styles.section}>
        {heading('Links')}
        <View>
          {ABOUT_REPOSITORIES.map(repository=>(
            <RepositoryLink key={repository.name} repository={repository} openLink={openLink}/>
          ))}
        </View>
      </View>
    </ScrollView>
  </NativeBackView>;
}
const styles=StyleSheet.create({fill:{flex:1,minHeight:0},header:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:12,padding:12},title:{maxWidth:'100%',fontSize:22},button:{minHeight:44,padding:12,justifyContent:'center'},content:{paddingHorizontal:20,paddingTop:28,paddingBottom:120,gap:48},intro:{alignItems:'center',gap:16,paddingRight:Platform.OS==='ios'?44:0},brand:{textAlign:Platform.OS==='ios'?'center':'auto',fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:42,fontWeight:'700',letterSpacing:-0.5},summary:{fontSize:18,lineHeight:29,textAlign:'center'},heading:{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:24,fontWeight:'600'},section:{gap:16},body:{fontSize:16,lineHeight:28},card:{borderWidth:1,borderRadius:8,padding:24,gap:8},member:{fontSize:18,fontWeight:'600'},role:{fontSize:14},timeline:{borderLeftWidth:2,paddingLeft:20,marginLeft:6,gap:20},milestone:{fontSize:16,fontWeight:'600'},release:{gap:4},dot:{position:'absolute',left:-26,top:5,width:10,height:10,borderRadius:5,borderWidth:2},date:{fontSize:12},
  link:{minHeight:48,flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,paddingHorizontal:4},
  linkName:{minWidth:0,flex:1,fontSize:15,fontWeight:'500'},
  linkError:{paddingStart:34,paddingBottom:12,fontSize:14},
});
