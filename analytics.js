/* Google Analytics. Put the measurement ID (it starts with G-) between the quotes to turn it on.
   It only runs on suyashsingh.com, so previews are never counted. */
const GA_ID='';
if(/^G-[A-Z0-9]+$/.test(GA_ID)&&/(^|\.)suyashsingh\.com$/.test(location.hostname)){const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA_ID)}
