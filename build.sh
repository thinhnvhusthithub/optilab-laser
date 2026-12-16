#!/bin/bash
cd "$(dirname "$0")/src"
cat head.html style.css body.html core.js trace.js app1.js app2.js guide.js main.js tail.html > ../index.html
for f in core trace app1 app2 guide main; do node --check $f.js || exit 1; done
wc -c ../index.html
