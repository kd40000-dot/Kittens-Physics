/* Experimental clone runs in its own Android sandbox and cannot join the
 * production Cloudflare live-sync session or become its canonical owner.
 */
(function (global) {
  'use strict';
  var message='Live Sync is disabled in Physics Kittens Lab to protect your main phone and watch saves.';
  function denied(){return Promise.reject(new Error(message));}
  function status(){return {configured:false,role:'offline',message:message,config:{},serverState:null};}
  global.KittensLiveSyncPhone={
    init:function(){return false;},initialize:denied,
    createWatchPairCode:denied,takeControl:denied,forceControl:denied,
    scheduleCommit:function(){},pushLiveNow:function(){return false;},
    commitNow:function(){return Promise.resolve({ok:false,type:'experiment-disabled'});},
    getStatus:status,getEndpoint:function(){return '';},disable:function(){}
  };
})(window);
