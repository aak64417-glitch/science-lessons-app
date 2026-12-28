#!/bin/bash
# يجمع مشاهد الصور المتحركة في tools/anim.js
cd "$(dirname "$0")" && cat 00-head.js 01-real.js 10*.js 11*.js 12*.js 13*.js 2*.js 3*.js 4*.js 90-map.js > ../../tools/anim.js && node --check ../../tools/anim.js && wc -c ../../tools/anim.js
