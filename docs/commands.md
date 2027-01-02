# Sonara — Command Reference

Har command Hindi, Roman Urdu, Urdu script ya English mein chalti hai.
**Ctrl + Space** = bar kholo/band karo · **Esc** = sab roko.

## Apps kholo / band karo

| Bolo | Action |
| --- | --- |
| `Chrome kholo` · `Chrome chalao` · `کروم کھولو` · `Open Chrome` | App launch |
| `Notepad khol do` · `Calculator kholo` · `WhatsApp kholo` | App launch |
| `YouTube kholo` | YouTube browser mein |
| `Chrome band karo` · `Window band kar do` · `بند کرو` | Graceful close |

Supported apps: Chrome, Edge, Firefox, Notepad, Calculator, File Explorer,
WhatsApp, YouTube, VS Code, Paint, Settings, Word, Excel, PowerPoint,
Spotify, Terminal, Camera, Photos.

## Browser

| Bolo | Action |
| --- | --- |
| `Naya tab kholo` · `New tab` · `نیا ٹیب کھولو` | New tab |
| `Naya tab mein YouTube kholo` | YouTube in a new tab |
| `Search karo Lahore ka mausam` · `Google karo best chai recipe` | Google search |
| `Neeche scroll karo` · `नीचे स्क्रॉल करो` · `نیچے سکرول کرو` | Scroll down |
| `Aadha page upar scroll karo` | Half-page up |
| `Poora page neeche scroll karo` | Scroll far down |

## Kaam ki cheezein

| Bolo | Action |
| --- | --- |
| `Screenshot lo` · `Tasveer kheench lo` · `اسکرین شاٹ لو` | PNG → `Pictures/Sonara` |
| `Likho Assalam o Alaikum` · `Type karo meeting at ten` | Focused window mein type |
| `Note banao kal das baje meeting hai` | Note → `Documents/Sonara/notes.txt` |
| `Enter dabao` | Enter key |
| `Click karo` | Click (targeting v0.2 mein) |

## Windows sajana

| Bolo | Action |
| --- | --- |
| `Window left kar do` · `Window baayein taraf laga do` | Snap left (Win+←) |
| `Window right kar do` · `Window daayein taraf laga do` | Snap right (Win+→) |
| `Window bari kar do` / `full screen karo` | Maximize |
| `Chrome aur Notepad side by side laga do` | Dono apps barabar (v0.2 focus polish) |

## Awaz

| Bolo | Action |
| --- | --- |
| `Awaz barhao` · `Volume up` · `آواز بڑھاؤ` | Volume up |
| `Volume kam karo` · `Awaz halki karo` | Volume down |
| `Mute kar do` | Mute toggle |

## Gana, timer, roshni (v0.2)

| Bolo | Action |
| --- | --- |
| `Gana chalao` · `Pause karo` · `گانا چلاؤ` | Play / pause |
| `Agla gana` · `Next song` | Next track |
| `Pichla gana` · `Previous song` | Previous track |
| `Das minute timer lagao` · `5 minute ka timer lagao` | Timer (1–180 minute, digits ya bole hue number) |
| `Roshni barhao` · `Brightness kam karo` | Laptop screen brightness ±10% |

## Wake phrase, yaad dehani, lock (v0.3)

| Bolo | Action |
| --- | --- |
| `Sonara, Chrome kholo` · `Hey Sonara, awaz barhao` | Wake phrase ke baad command |
| `Sonara` | Bar jaag jata hai, command ka intezar |
| `Das minute baad yaad dilao paani peena hai` | 10 minute baad notification |
| `Remind me in 5 minutes to call ammi` | Reminder (English) |
| `PC lock karo` · `Lock the pc` | Windows lock screen |
| ↑ / ↓ keys | Pichli commands history se (sirf is session mein) |

## Clipboard (v0.4)

| Bolo | Action |
| --- | --- |
| `Copy karo <text>` · `Clipboard mein likho <text>` · `कॉपी करो <text>` | Text clipboard par (bilkul waisa hi) |
| `Copy karo` (baghair text) · `کاپی کرو` | Selected text copy (Ctrl+C) |
| `Paste karo` · `Chipka do` · `पेस्ट करो` · `چسپاں کرو` | Paste (Ctrl+V) |
| `Sab select karo` · `Select all` | Sab select (Ctrl+A) |
| `Clipboard mein kya hai` | Clipboard ka text parho |

## Voice snippets (v0.5)

| Bolo | Action |
| --- | --- |
| `Snippet banao salaam: Assalam o Alaikum doston` | Snippet save (local file) |
| `Yaad rakho address matlab Lahore, Pakistan` | Snippet save, doosri phrasing |
| `Snippet salaam likho` | Poora text focused window mein type |
| `Snippets dikhao` | Saved snippet naam ki list |

Snippets sirf tumhare PC par `Documents/Sonara/snippets.json` mein rehte hain.

## ⚠️ Risky commands — hamesha ijazat pehle

Ye commands **kabhi khud nahi chalte**. Sonara pehle poochhta hai,
aur “haan” ke baad bhi aakhri click tumhe khud karna hota hai:

- `Message bhej do` · `پیغام بھیج دو` (send)
- `Ye file delete karo` (delete)
- `Order kar do` · `Khareed lo` (purchase)
- `Payment karo` (pay)
- `Computer band karo` · `Restart karo` (shutdown/restart)

**Esc** dabate hi chal raha kaam ruk jata hai aur baaki queue block ho jati hai.

## Voice editing (v0.6)

| Command | Kaam |
|---|---|
| `Undo karo` · `Wapas lo` · `पूर्ववत करो` · `واپس لو` | Undo (Ctrl+Z) |
| `Redo karo` · `Phir se karo` | Redo (Ctrl+Y) |
| `Save karo` · `सेव करो` · `محفوظ کرو` | File save (Ctrl+S) |
| `Akhri lafz mitao` · `Delete last word` | Aakhri lafz delete |
| `Nayi line` · `Naya paragraph` | New line / paragraph |

Sirf exact editing phrases chalti hain — `ye file delete karo` par
approval wala safety rule waisa hi qaim hai.


## Voice macros (v0.7)

| Bolo | Action |
| --- | --- |
| `Macro banao subah: Chrome kholo; awaz barhao; screenshot lo` | Chain save (local file, zyada se zyada 8 steps) |
| `Macro banao kaam: notepad kholo phir save karo` | Steps `phir` se bhi alag ho sakte hain |
| `Macro subah chalao` | Poori chain tartib se chalao |
| `Macros dikhao` | Saved macro naam ki list |

Macros sirf tumhare PC par `Documents/Sonara/macros.json` mein rehte
hain. Risky step (send/delete/buy/pay/shutdown), na-maloom command ya
macro ke andar macro save/run dono waqt refuse ho jata hai — chain
approval ko bypass nahi kar sakti. **Esc** baaki chain rok deta hai.

## Personal dictionary (v0.8)

| Command | Kaam |
| --- | --- |
| `Dictionary banao qamar: Qamar` | Spoken lafz ki exact spelling save (local file) |
| `Dictionary mein daalo sonara matlab Sonara` | Save, doosri phrasing |
| `Dictionary dikhao` | Saved lafz/spelling ki list |

Dictionary sirf tumhare PC par `Documents/Sonara/dictionary.json` mein
rehti hai. Jab Sonara dictated text type kare ya clipboard par rakhe,
saved lafz khud sahi spelling mein badal jate hain — sirf poore lafz,
commands kabhi nahi badalte.

## Dictation history (v0.9)

| Bolo | Action |
| --- | --- |
| `History dikhao` | Pichli typed/copied lines ki list |
| `History mein dhoondo meeting` | History mein lafz search |
| `Pichli dictation copy karo` | Aakhri line dobara clipboard par |

Har typed/copied line khud save hoti hai — sirf tumhare PC par
`Documents/Sonara/history.json` mein, aakhri 50 entries. Cloud nahi.

## Snippet templates + history export (v1.1)

| Command | Kya hoga |
| --- | --- |
| `Snippet banao report: Aaj {date} ({day}) ki report, {time}` | Template snippet save |
| `Snippet report likho` | {date}/{time}/{day} aaj ki values se bhar kar type |
| `History export karo` | History `Documents/Sonara/history-export.md` mein save |

Unknown placeholder (masalan `{naam}`) jaisa likha hai waisa hi rehta hai.

## Writing modes (v1.0)

| Bolo | Action |
| --- | --- |
| `Mode professional lagao` | Sentence case + aakhir mein full stop (email/daftar) |
| `Mode casual lagao` | Chat style, extra spaces saaf |
| `Mode notes lagao` | Har jumla bullet point ban jata hai |
| `Mode code lagao` | Text bilkul exact, dictionary bhi nahi lagti |
| `Mode band karo` | Normal mode par wapas |
| `Mode dikhao` | Abhi kaunsa mode chal raha hai |

Mode sirf tumhare PC par `Documents/Sonara/mode.json` mein save hota
hai aur sirf typed/copied/snippet text ko shape deta hai — commands
kabhi nahi badalte.

## Dictation polish + stats (v1.2)

| Bolo | Action |
| --- | --- |
| `Polish band karo` | Filler cleanup off |
| `Polish on karo` | Filler cleanup on (default) |
| `Polish dikhao` | Polish on hai ya off |
| `Stats dikhao` | Entries, words, typed/clipboard, typing minutes saved |

Polish sirf typed/copied/snippet text se filler lafz (um, you know,
matlab ke, hmm) aur dohre lafz saaf karta hai — commands kabhi nahi
badalte, code mode bilkul exact rehta hai. Stats sirf tumhari local
history se bante hain, kuch upload nahi hota.
## Smart numbers (v1.3)

| Bolo | Action |
| --- | --- |
| `Numbers band karo` | Spoken numbers digits mein nahi badlenge |
| `Numbers on karo` | Smart numbers on (default) |
| `Numbers dikhao` | Numbers on hain ya off |

Typed/copied/snippet text mein bole hue numbers digits ban jate hain,
chaaron zabanon mein: "panch sau rupay" → "500 rupay", "twenty five
percent" → "25%", "do lakh pachaas hazaar" → "250000", "dedh ghanta"
→ "1.5 ghanta". Akela chhota number sirf unit se pehle badalta hai,
is liye "ek banda" lafz hi rehta hai. Commands kabhi nahi badalte,
code mode bilkul exact rehta hai.

## Smart contacts (v1.5)

| Bolo | Action |
| --- | --- |
| `Email band karo` | Bole hue email/website pate asal pate nahi banenge |
| `Email on karo` | Smart contacts on (default) |
| `Email dikhao` | Smart contacts on hai ya off |

Typed/copied/snippet text mein bole hue pate asal pate ban jate hain,
chaaron zabanon mein: "qamar at gmail dot com" → "qamar@gmail.com",
"github dot com slash qamartrader" → "github.com/qamartrader".
Sirf dot ke baad mashhoor ending (com, pk, org...) ho tab hi badalta
hai — aam jumlay, commands aur code mode bilkul exact rehte hain.

## Spoken punctuation (v1.4)

| Bolo | Action |
| --- | --- |
| `Punctuation band karo` | Bole hue nishaan alamat nahi banenge |
| `Punctuation on karo` | Spoken punctuation on (default) |
| `Punctuation dikhao` | Punctuation on hai ya off |

Typed/copied/snippet text mein bole hue nishaan asal alamat ban jate
hain, chaaron zabanon mein: "kal aao ga full stop" → "kal aao ga.",
"theek hai sawaliya nishan" → "theek hai?", comma/koma, colon,
bracket kholo/band karo aur "nayi line" bhi. Commands kabhi nahi
badalte, code mode bilkul exact rehta hai.
