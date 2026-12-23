python3 - "$@" <<'P'
import sys
from PIL import Image
I=[Image.open(f'/tmp/{n}').convert('RGB') for n in sys.argv[1:]]; w,h=I[0].size; c=2; a=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for i,q in enumerate(I): a.paste(q.resize((w,h)),((i%c)*w,(i//c)*h))
a.thumbnail((1800,1800)); a.save('/tmp/A.jpg',quality=88)
P
