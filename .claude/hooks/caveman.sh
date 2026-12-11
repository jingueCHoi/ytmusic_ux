#!/bin/sh
# caveman 상태에 따라 Claude에 전달할 안내를 출력한다.
# 사용: caveman.sh start (대화 시작·요약 후) | caveman.sh turn (메시지마다)
dir="${CLAUDE_PROJECT_DIR:-.}/.claude"
mode="$1"

# 완전 끔: 아무것도 하지 않는다
[ -f "$dir/caveman.disabled" ] && exit 0

# 잠깐 끔: 대화 시작 때만 다시 켤지 묻게 한다
if [ -f "$dir/caveman.paused" ]; then
  if [ "$mode" = "start" ]; then
    echo "[caveman 잠깐 끔 상태] 사용자에게 첫 답에서 먼저 물어라: \"caveman 다시 켤까? (켜기 / 계속 끔 / 완전히 끄기)\". 답에 따른 처리는 caveman 스킬의 '켜짐·꺼짐 상태'를 따른다."
  fi
  exit 0
fi

# 켜짐
if [ "$mode" = "start" ]; then
  echo "[caveman 모드 켜짐 - 이 대화 내내 아래 규칙으로 답하라]"
  awk 'c>=2{print} /^---$/{c++}' "$dir/skills/caveman/SKILL.md"
else
  echo "[caveman 모드 유지 - 대화 답변은 원시인 말투]"
fi
