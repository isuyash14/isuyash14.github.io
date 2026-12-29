/* Google Analytics, through the Google tag for this site (Measurement ID G-54C83TH3B5).
   It only runs on suyashsingh.com, so previews are never counted. */
const GOOGLE_TAG='GTM-5RG2N8H7';
if(/(^|\.)suyashsingh\.com$/.test(location.hostname)){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+GOOGLE_TAG;document.head.append(s)}
/* Microsoft Clarity: replays and heatmaps of how the page is used. No cookies, and the contact form is hidden from it. */
const CLARITY='100l5r21sie';
if(/(^|\.)suyashsingh\.com$/.test(location.hostname)){window.clarity=window.clarity||function(){(clarity.q=clarity.q||[]).push(arguments)};clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});const c=document.createElement('script');c.async=true;c.src='https://www.clarity.ms/tag/'+CLARITY;document.head.append(c)}
