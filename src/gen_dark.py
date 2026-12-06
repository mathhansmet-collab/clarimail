import re, json, subprocess
src=open('App.jsx').read()
cls=sorted(set(re.findall(r"(?<![\w:-])((?:[a-z-]+:)*(?:bg|text|border|ring|divide|placeholder)-(?:white|black|(?:zinc|slate|blue|red|amber|emerald|violet|pink|orange|teal|sky)-[0-9]+))(?![\w-])", src)))
pal=json.loads(subprocess.check_output(['node','-e',"const c=require('tailwindcss/colors');console.log(JSON.stringify({zinc:c.zinc,slate:c.slate,blue:c.blue,red:c.red,amber:c.amber,emerald:c.emerald,violet:c.violet,pink:c.pink,orange:c.orange,teal:c.teal,sky:c.sky}))"]))
def rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def rgba(col,sh,a): r,g,b=rgb(pal[col][sh]); return f"rgba({r},{g},{b},{a})"
BG={'white':'#18181b','zinc-50':'#1e1e22','zinc-100':'#27272a','zinc-200':'#3f3f46','zinc-300':'#52525b','zinc-900':'#3f3f46'}
HBG={'white':'#27272a','zinc-50':'#232327','zinc-100':'#2c2c31','zinc-200':'#3f3f46','zinc-800':'#52525b'}
TX={'zinc-900':'#fafafa','zinc-800':'#e4e4e7','zinc-700':'#d4d4d8','zinc-600':'#a1a1aa','zinc-500':'#8e8e96','zinc-400':'#71717a','zinc-300':'#52525b'}
BD={'zinc-100':'#27272a','zinc-200':'#34343a','zinc-300':'#52525b','zinc-400':'#71717a','zinc-900':'#a1a1aa'}
RG={'zinc-100':'#27272a','zinc-200':'#3f3f46','zinc-900':'#d4d4d8'}
def value(prop,color,variant):
    if color in ('black',): return None
    neutral = color=='white' or color.startswith('zinc') or color.startswith('slate')
    if neutral and color.startswith('slate'): return None
    hov = variant!=''
    if prop=='bg':
        if neutral:
            t=(HBG if hov and variant!='focus-within' else BG).get(color)
            return t and f"background-color:{t}"
        col,sh=color.rsplit('-',1)
        if sh in('50','100'): return f"background-color:{rgba(col,'500',0.2 if hov else 0.14)}"
        return None
    if prop in('text','placeholder'):
        if neutral:
            t=TX.get(color); return t and f"color:{t}"
        col,sh=color.rsplit('-',1)
        m={'600':'400','700':'300','800':'200','900':'200'}.get(sh)
        return m and f"color:{pal[col][m]}"
    if prop in('border','divide'):
        if neutral:
            t=BD.get(color); return t and f"border-color:{t}"
        col,sh=color.rsplit('-',1)
        if sh in('100','200'): return f"border-color:{rgba(col,'500',0.32)}"
        if sh in('300','400'): return f"border-color:{rgba(col,'400',0.6)}"
        return None
    if prop=='ring':
        if neutral:
            t=RG.get(color); return t and f"--tw-ring-color:{t}"
        col,sh=color.rsplit('-',1)
        if sh=='200': return f"--tw-ring-color:{rgba(col,'500',0.38)}"
        return None
out=[]
for c in cls:
    parts=c.split(':'); base=parts[-1]; variants=parts[:-1]
    if any(v in('sm','md','lg','xl') for v in variants):
        bp=[v for v in variants if v in('sm','md','lg','xl')][0]; variants=[v for v in variants if v!=bp]
    else: bp=None
    variant=variants[0] if variants else ''
    m=re.match(r"(bg|text|border|ring|divide|placeholder)-(.+)",base); prop,color=m.groups()
    if variant=='placeholder': prop='placeholder'
    v=value(prop,color,variant)
    if not v: continue
    esc=c.replace(':','\\:')
    if variant=='hover': sel=f".dark .{esc}:hover"
    elif variant=='focus': sel=f".dark .{esc}:focus"
    elif variant=='focus-within': sel=f".dark .{esc}:focus-within"
    elif variant=='group-hover': sel=f".dark .group:hover .{esc}"
    elif variant=='placeholder': sel=f".dark .{esc}::placeholder"
    elif variant=='disabled': sel=f".dark .{esc}:disabled"
    elif variant=='': sel=f".dark .{esc}"
    else: continue
    if prop=='divide': sel=f"{sel} > :not([hidden]) ~ :not([hidden])"
    rule=f"{sel}{{{v}}}"
    if bp: rule="@media (min-width:1280px){"+rule+"}" if bp=='xl' else rule
    out.append(rule)
base=""".dark{color-scheme:dark}.dark body{background:#18181b;color:#e4e4e7}
.dark input,.dark textarea,.dark select{color:inherit}
.dark .ring-offset-2{--tw-ring-offset-color:#18181b}
.dark .shadow-sm,.dark .shadow-lg,.dark .shadow-2xl{--tw-shadow-color:rgba(0,0,0,.6)}
"""
open('dark.css','w').write(base+"\n".join(out)+"\n")
print(len(cls),'classes,',len(out),'rules')
