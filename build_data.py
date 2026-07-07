import json

with open('data_export.json', encoding='utf-8') as f:
    d = json.load(f)

def transform(items):
    out = []
    for t in items:
        ans_num = int(str(t['answer']).replace('번', '').strip())
        out.append({
            'order': t['order'],
            'scene': t['scene'],
            'term': t['term'],
            'termEn': t['termEn'],
            'oneLiner': t['oneLiner'],
            'analogy': t['analogy'],
            'useCase': t['useCase'],
            'question': t['question'],
            'choices': t['choices'],
            'answerIndex': ans_num - 1,
            'instructorScript': t['instructorScript'],
            'avoidExplain': t['avoidExplain'],
            'checkQuestion': t['checkQuestion'],
            'checkAnswer': t['checkAnswer'],
        })
    return out

terms30 = transform(d['terms30'])
core10 = transform(d['core10'])

js_content = "// 엑셀에서 변환된 AI 용어 데이터 (자동 생성 파일 - 수정 시 원본 엑셀도 함께 갱신하세요)\n"
js_content += "const TERMS_30 = " + json.dumps(terms30, ensure_ascii=False, indent=2) + ";\n\n"
js_content += "const CORE_10 = " + json.dumps(core10, ensure_ascii=False, indent=2) + ";\n"

with open('data.js', 'w', encoding='utf-8') as f:
    f.write(js_content)

print("data.js written, size:", len(js_content))
print(json.dumps(terms30[0], ensure_ascii=False, indent=2))
