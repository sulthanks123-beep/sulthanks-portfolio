# Google product images, 1200x900 -> prod/<slug>.jpg
import os
from playwright.sync_api import sync_playwright
from build import CSS,P
def T(t,s,w=1030): return f'<h1 class="a" style="left:84px;top:80px;width:{w}px">{t}</h1><div class="a" style="left:84px;top:254px;font-size:38px;width:{w}px">{s}</div>'
def shot(f,st,box): return f'<div class="a" style="{box};border-radius:22px;overflow:hidden;background:#fff"><img src="{P}works/{f}" style="position:absolute;{st}"></div>'
BY='<div class="by">Sulthan K S, Dubai</div>'
C={
'meta-ads':('v',T('Meta Ads<br>management','From AED 2,000 a month')+shot('wayhomes/meta-campaigns.webp','width:2150px;left:-90px;top:0','left:84px;top:360px;width:1200px;height:370px;border-radius:22px 0 0 22px')),
'google-ads':('g',T('Google Ads<br>management','From AED 2,000 a month')+shot('dotin-admissions/google-ads.webp','width:1900px;left:0;top:-330px','left:84px;top:360px;width:1200px;height:370px;border-radius:22px 0 0 22px')),
'meta-and-google':('w',T('Meta and Google<br>Ads together','From AED 3,500 a month')+'''<div class="a" style="left:84px;top:360px;width:504px;height:370px;background:#7644ff;color:#fff;border-radius:26px;padding:44px"><div style="font:800 46px S;margin-bottom:22px">Meta Ads</div>Reach people before they start searching</div>
<div class="a" style="left:612px;top:360px;width:504px;height:370px;background:#120a2a;color:#fff;border-radius:26px;padding:44px"><div style="font:800 46px S;margin-bottom:22px">Google Ads</div>Be there when they search for what you sell</div>'''),
'whatsapp-leads':('v',T('WhatsApp leads<br>in the UAE','Ads that open a chat with your team')+'''<div class="a" style="left:84px;top:372px;width:600px;background:#fff;color:#120a2a;border-radius:8px 30px 30px 30px;padding:28px 36px;font-size:36px">Hi, I saw your ad on Instagram. Are you open today?</div>
<div class="a" style="right:84px;top:560px;width:600px;background:#d6ffcf;color:#0c2b0a;border-radius:30px 8px 30px 30px;padding:28px 36px;font-size:36px">Yes, until 9 pm. What are you looking for?</div>'''),
'ecommerce-ads':('g',T('Ads for online<br>stores','Meta Ads for Shopify brands',1030)+shot('wayhomes/shopify.webp','width:1750px;left:-20px;top:-205px','left:84px;top:360px;width:1200px;height:370px;border-radius:22px 0 0 22px;background:#000')),
'free-review':('g',T('Free check<br>of your ads','Meta Ads and Google Ads',640)+f'<div class="a" style="left:84px;top:380px;font-size:36px;line-height:1.75;width:560px">What is wasting money<br>If your tracking works<br>What to change first</div><img class="a" src="{P}models/avatar.webp" style="height:860px;right:-10px;bottom:-60px">'),
}
os.makedirs('prod',exist_ok=True)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900})
  for k,(c,h) in C.items():
    open('_t.html','w').write(f'<meta charset=utf8><style>{CSS}</style><body class="{c}">{h}{BY}')
    pg.goto('file:///home/claude/work/gbp/_t.html');pg.evaluate('document.fonts.ready');pg.wait_for_timeout(200)
    pg.screenshot(path=f'prod/{k}.jpg',type='jpeg',quality=92)
