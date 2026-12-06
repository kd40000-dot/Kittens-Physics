package com.kittensphysics.mathinputprototype;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Color;
import android.view.View;
import android.view.WindowInsets;
import android.view.RoundedCorner;
import android.view.inputmethod.InputMethodManager;
import android.widget.FrameLayout;
import android.webkit.*;
public final class MainActivity extends Activity {
 private WebView web;
 private FrameLayout root;
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
  root=new FrameLayout(this);
  root.setBackgroundColor(Color.rgb(40,42,54));
  root.setFocusableInTouchMode(true);
  web=new WebView(this);
  web.setBackgroundColor(Color.rgb(40,42,54));
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setAllowFileAccessFromFileURLs(false);
  s.setAllowUniversalAccessFromFileURLs(false);
  s.setBlockNetworkLoads(true);
  s.setSupportMultipleWindows(false);
  s.setJavaScriptCanOpenWindowsAutomatically(false);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
   @Override public void onReceivedError(WebView w,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())w.loadData("<h2>Local prototype failed to load.</h2>","text/html","UTF-8");}
  });
  root.addView(web,new FrameLayout.LayoutParams(-1,-1));
  setContentView(root);
  root.requestFocus();
  if(Build.VERSION.SDK_INT>=30){
   root.setOnApplyWindowInsetsListener((v,insets)->{
    android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
    android.graphics.Insets ime=insets.getInsets(WindowInsets.Type.ime());
    int top=bars.top,bottom=bars.bottom;
    if(Build.VERSION.SDK_INT>=31){
     top=Math.max(top,Math.max(radius(insets,RoundedCorner.POSITION_TOP_LEFT),radius(insets,RoundedCorner.POSITION_TOP_RIGHT)));
     bottom=Math.max(bottom,Math.max(radius(insets,RoundedCorner.POSITION_BOTTOM_LEFT),radius(insets,RoundedCorner.POSITION_BOTTOM_RIGHT)));
    }
    // Padding the parent changes the actual WebView viewport, not merely its drawing offset.
    v.setPadding(bars.left,top,bars.right,Math.max(bottom,ime.bottom));
    return WindowInsets.CONSUMED;
   });root.requestApplyInsets();
  }
  web.loadUrl("file:///android_asset/index.html");
 }
 private static int radius(WindowInsets insets,int position){
  RoundedCorner corner=insets.getRoundedCorner(position);
  return corner==null?0:corner.getRadius();
 }
 private void hideNativeKeyboard(){
  InputMethodManager imm=(InputMethodManager)getSystemService(INPUT_METHOD_SERVICE);
  if(imm!=null)imm.hideSoftInputFromWindow(web.getWindowToken(),0);
 }
 @Override protected void onPause(){
  if(web!=null){
   web.evaluateJavascript("window.suspendMathInput && window.suspendMathInput()",null);
   hideNativeKeyboard();
   web.clearFocus();
   root.requestFocus();
   web.onPause();
  }
  super.onPause();
 }
 @Override protected void onResume(){
  super.onResume();
  if(web!=null){
   web.onResume();
   web.evaluateJavascript("window.resumeMathInput && window.resumeMathInput()",null);
  }
 }
 @Override public void onBackPressed(){
  web.evaluateJavascript("window.closeMathKeyboard ? window.closeMathKeyboard() : false", result->{if(!"true".equals(result))super.onBackPressed();});
 }
 @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
