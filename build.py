# Google post images, 1200x900. Run: python3 build.py  -> out/<slug>.jpg
import os
from playwright.sync_api import sync_playwright
P='file:///home/claude/sulthanks-portfolio/web/public/'
F='file:///home/claude/work/gbp/node_modules/@fontsource/'
CSS='''
@font-face{font-family:S;font-weight:800;src:url(%ssyne/files/syne-latin-800-normal.woff2)}
@font-face{font-family:M;font-weight:500;src:url(%smanrope/files/manrope-latin-500-normal.woff2)}
@font-face{font-family:M;font-weight:800;src:url(%smanrope/files/manrope-latin-800-normal.woff2)}
@font-face{font-family:M;font-weight:700;src:url(%smanrope/files/manrope-latin-700-normal.woff2)}
*{box-sizing:border-box;margin:0}body{width:1200px;height:900px;overflow:hidden;position:relative;font:500 32px/1.35 M;color:#fff;background:#08060f}
h1{font:800 70px/1.06 S;letter-spacing:-.02em}.a{position:absolute}.by{position:absolute;left:84px;bottom:70px;font:700 27px M}
.v{background:#7644ff}.w{background:#fff;color:#120a2a}.g{background:radial-gradient(900px 700px at 90%% 100%%,#4a22c4 0,transparent 70%%),#08060f}
'''%(F,F,F,F)
BY='<div class="by">Sulthan K S, Meta and Google Ads in Dubai</div>'
C={
'budget-2027':('w','''<h1 class="a" style="left:84px;top:84px;width:1030px">Your 2027 ad budget is&nbsp;really two bills</h1>
<div class="a" style="left:84px;top:350px;width:610px;height:360px;background:#7644ff;color:#fff;border-radius:26px;padding:40px"><div style="font-weight:700">Ad budget</div><div style="font:800 96px/1.1 M;letter-spacing:-.03em;margin:14px 0 12px">AED 3,000</div>You pay Meta directly</div>
<div class="a" style="left:718px;top:350px;width:398px;height:360px;background:#120a2a;color:#fff;border-radius:26px;padding:40px"><div style="font-weight:700">Management</div><div style="font:800 62px/1.1 M;letter-spacing:-.03em;margin:14px 0 12px">AED 2,000</div>You pay the person running your ads</div>
<div class="a" style="right:84px;bottom:70px;font-size:25px;color:#5b5470">Example first month</div>'''),
'whatsapp-cost':('v','''<h1 class="a" style="left:84px;top:84px;width:1000px">What one WhatsApp chat costs in Dubai</h1>
<div class="a" style="left:84px;top:352px;width:640px;background:#fff;color:#120a2a;border-radius:8px 30px 30px 30px;padding:30px 36px;font-size:36px">Hi, I saw your ad. How do I start a business in Dubai?</div>
<div class="a" style="right:84px;top:532px;width:640px;background:#d6ffcf;color:#0c2b0a;border-radius:30px 8px 30px 30px;padding:28px 36px"><div style="font:800 68px/1.1 M;letter-spacing:-.03em">AED 2.28 to 7.74</div><div style="margin-top:8px">per conversation, my 2026 campaigns for a Dubai business hub</div></div>'''),
'google-ctr':('g','''<h1 class="a" style="left:84px;top:84px;width:1030px"><span style="font:800 190px/1 M;letter-spacing:-.04em">14.39%%</span><br>clicked the ad</h1>
<div class="a" style="left:84px;top:372px;width:1000px">Google Search ads for an academy in India: 1,393 clicks</div>
<div class="a" style="left:84px;top:490px;width:1240px;height:270px;border-radius:20px 0 0 20px;overflow:hidden;background:#fff"><img src="%sworks/dotin-admissions/google-ads.webp" style="position:absolute;width:1750px;left:0;top:-305px"></div>'''%P),
'free-review':('g','''<h1 class="a" style="left:84px;top:84px;width:640px">I'll check<br>your ads<br>for free</h1>
<div class="a" style="left:84px;top:400px;width:600px;font-size:36px;line-height:1.75">What is wasting money<br>If your tracking works<br>What I would change first</div>
<div class="a" style="left:84px;top:650px;background:#7644ff;border-radius:60px;padding:20px 38px;font-weight:700">Meta Ads and Google Ads</div>
<img class="a" src="%smodels/avatar.webp" style="height:860px;right:-10px;bottom:-60px">'''%P),
'google-ads-waste':('w','''<h1 class="a" style="left:84px;top:84px;width:1030px">Is your Google Ads money leaking?</h1>
<div class="a" style="left:84px;top:318px;width:1030px;font-size:37px">'''+''.join('<div style="display:flex;gap:26px;align-items:center;padding:13px 0;border-bottom:2px solid #e6e0f7"><span style="flex:none;width:36px;height:36px;border:4px solid #7644ff;border-radius:9px"></span>%s</div>'%t for t in ['No negative keywords','Broad match, and nobody checks the searches','No conversion tracking','Every ad goes to the home page','Ads show in every emirate, at every hour'])+'''</div><div class="a" style="right:84px;bottom:70px;font:700 27px M;color:#7644ff">Two ticks? Time to check.</div>'''),
'shopify-sales':('g','''<h1 class="a" style="left:84px;top:84px;width:520px"><span style="font:800 150px/1 M;letter-spacing:-.04em">&#8377;6.5M</span><br><span style="font-size:56px;line-height:1.1">in store<br>sales</span></h1>
<div class="a" style="left:84px;top:440px;width:440px">13,362 orders for a home products store in India. I ran its Meta Ads, April 2025 to October 2026.</div>
<img class="a" src="%sworks/wayhomes/shopify.webp" style="width:820px;right:-260px;top:130px;border-radius:30px;border:2px solid #3b2a77">'''%P),
'freelancer-agency':('v','''<h1 class="a" style="left:84px;top:84px;width:1030px">Freelancer or agency?</h1>
<div class="a" style="left:84px;top:290px;width:504px;height:440px;background:#fff;color:#120a2a;border-radius:26px;padding:42px"><div style="font:800 46px S;margin-bottom:22px">Freelancer</div>You need ads on one or two channels.<br><br>You want to talk to the person doing the work.</div>
<div class="a" style="left:612px;top:290px;width:504px;height:440px;background:#120a2a;border-radius:26px;padding:42px"><div style="font:800 46px S;margin-bottom:22px">Agency</div>You need design, video, SEO and ads together.<br><br>You need cover when someone is away.</div>'''),
'ramadan-2027':('g','''<svg class="a" style="right:70px;top:60px" width="380" height="380" viewBox="0 0 100 100"><path d="M62 6a44 44 0 1 0 30 62A36 36 0 1 1 62 6z" fill="#a98bff"/></svg>
<h1 class="a" style="left:84px;top:84px;width:620px">Ramadan<br>ads start<br>in January</h1>
<div class="a" style="left:84px;top:440px;width:1030px;font-size:36px;line-height:1.7">Now: film and design the ads<br>Two weeks before: test them on a small budget<br>In Ramadan: put the budget behind the winners</div>'''),
}
os.makedirs('out',exist_ok=True)
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900})
    for k,(c,h) in C.items():
      open('/home/claude/work/gbp/_t.html','w').write(f'<meta charset=utf8><style>{CSS}</style><body class="{c}">{h}{BY}')
      pg.goto('file:///home/claude/work/gbp/_t.html');pg.evaluate('document.fonts.ready');pg.wait_for_timeout(200)
      pg.screenshot(path=f'out/{k}.jpg',type='jpeg',quality=92)
    b.close()
