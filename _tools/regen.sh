#!/bin/bash
# 동네값 지역별 페이지(SEO) 다시 만들기 — 저장소 안의 사이트(index.html·*.js)로 화면 목록을 뽑아 정적 페이지 생성 후 커밋·푸시
# 사용: bash _tools/regen.sh        (전체, 약 1시간 반)
#       DRY=1 LIM=1 bash _tools/regen.sh   (시험: 시·도 1곳만, 푸시 안 함)
set -u
R=$(cd "$(dirname "$0")/.." && pwd); T=$R/_tools; W=${W:-/tmp/dongnegap_regen}; LIM=${LIM:-999}
rm -rf $W; mkdir -p $W/sc $W/dsc $W/out; cd $W
echo "시작 $(TZ=Asia/Seoul date '+%F %T')"
run(){ G=$R node $T/$1 $2 $3 $LIM > $3.log 2>&1; }
# 1단계: 시·군·구 (6개 동시)
for grp in "oil,pharm,swim,gym,pila" "golf,study,dojo,kids,kinder" "aca,elem,mid,high,obgy,ped" "ent,im,vet,vpharm,vgroom,vhotel" "care,nhome,visit,funeral,campg,mart,apt,camp,wed"; do
  n=${grp%%,*}; run scrape.js $grp sc/$n.json &
done
[ "$LIM" = 999 ] && { G=$R node $T/mscrape.js sc/main.json > sc/main.log 2>&1 & }
wait; echo "1단계 끝 $(TZ=Asia/Seoul date '+%T') $(ls sc/*.json | wc -l)개"
# 2단계: 동·읍·면 (7개 동시)
for h in pharm kids aca ped im gym pila; do run dscrape.js $h dsc/$h.json & done
wait; echo "2단계 끝 $(TZ=Asia/Seoul date '+%T') $(ls dsc/*.json | wc -l)개"
DSC=$W/dsc python3 $T/seo_gen.py $W/sc $W/out | tail -3
N=$(find $W/out -name index.html | wc -l); echo "페이지 $N"
if [ "${DRY:-0}" = 1 ]; then echo "DRY 끝"; exit 0; fi
if [ "$N" -lt 12000 ]; then echo "보류: 페이지가 $N개뿐(12,000 미만) — 게시 안 함"; exit 2; fi
cp -r $W/out/* $R/ && cd $R && git add -A && git -c user.name=zioclean -c user.email=hope3710@naver.com commit -qm "지역별 페이지 주간 갱신 $(TZ=Asia/Seoul date +%F)" && git -c push.negotiate=true push -q 2>&1 | tail -2
echo "완료 $(TZ=Asia/Seoul date '+%F %T') 페이지 $N"
