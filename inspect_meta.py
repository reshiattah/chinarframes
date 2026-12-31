import re
pages = ['index.html','portfolio.html','pricing.html','contact.html','admin.html']
for f in pages:
    c = open(f,encoding='utf-8').read()
    m = re.search(r'<meta name="description" content="([^"]*)"', c)
    k = re.search(r'<meta name="keywords" content="([^"]*)"', c)
    print('===', f, '===')
    print('DESC:', m.group(1) if m else 'NONE')
    print('KEYS:', k.group(1) if k else 'NONE')
    print()
