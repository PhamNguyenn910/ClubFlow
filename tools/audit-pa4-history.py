import re,subprocess as s
from pathlib import PurePosixPath
def git(*args):return s.check_output(['git',*args])
refs=git('rev-list','--all').splitlines();paths=set();blobs=set()
for ref in refs:
 for item in git('ls-tree','-r','-z',ref).split(b'\0'):
  if not item:continue
  meta,path=item.split(b'\t',1); paths.add(path);blobs.add(meta.split()[2])
rules={ 'key material':rb'-----BEGIN (?:EC |OPENSSH |RSA )?PRIVATE KEY-----', 'provider token':rb'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16})\b','password-bearing database URL':rb'postgres(?:ql)?://[^\s:@/]+:[^\s/@<>]+@','JWT literal':rb'\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{18,}'}
findings=[]
for oid in blobs:
 data=git('cat-file','blob',oid)
 for label,pat in rules.items():
  if re.search(pat,data):findings.append((oid.decode(),label))
for p in paths:
 n=PurePosixPath(p.decode()).name
 if n in ['marking.env','.env'] or (n.startswith('.env.') and n!='.env.example'):findings.append((p.decode(),'env path'))
print('Reachable commits:',len(refs),'unique blobs:',len(blobs),'unique paths:',len(paths))
print('Pattern families:',', '.join(rules),'; tracked env paths')
for oid,label in findings:print(label,oid)
print('Matches requiring review:',len(findings))
if findings: raise SystemExit(1)
