"""Validate portable navigation targets, domain documents and ZIP dependencies."""
import importlib.util
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
DOCUMENTS = ('AGENTS.md', 'PROJECT-LAYOUT.md', 'docs/navigation.md',
             'docs/agents/domain.md', 'docs/agents/issue-tracker.md',
             'docs/agents/triage-labels.md', 'KURULUM-VE-TEST.md',
             'docs/production-sharing.md', 'docs/specs/automatic-identity-resolution.md')


def outside_fences(markdown):
    fence = None
    for line in markdown.splitlines():
        if fence:
            if re.fullmatch(r' {0,3}' + fence[0] + '{%d,}[ \\t]*' % len(fence), line):
                fence = None
        elif opening := re.match(r' {0,3}(`{3,}|~{3,})', line):
            fence = opening.group(1)
            yield ''
        else:
            yield line


def feature_table_references(markdown):
    table = re.search(
        r'^## Where do I change and test a feature\?[ \t]*\n(?:[ \t]*\n)*'
        r'\| *Task *\| *Implementation *\| *Focused check *\| *\n'
        r'(?:\| *:?-+:? *){3}\| *\n'
        r'((?:^\|[^\n]*(?:\n|$))+)', '\n'.join(outside_fences(markdown)), re.MULTILINE)
    return set(re.findall(r'[\w.-]+', table.group(1))) if table else set()


def validate(root, packaged):
    errors = []
    required = set(DOCUMENTS) | {'GLOSSARY.md', 'check-navigation.py', 'test-navigation.py'}
    required |= {p.relative_to(root).as_posix() for p in (root / 'docs/adr').glob('*.md')}
    for name in sorted(required):
        if not (root / name).is_file():
            errors.append('Missing ' + name)
        if name not in packaged:
            errors.append('Not included in development ZIP: ' + name)
    for name in DOCUMENTS:
        path = root / name
        if not path.is_file():
            continue
        for target in re.findall(r'\[[^\]]*\]\(([^)]+)\)', path.read_text()):
            target = target.strip('<>')
            url = urlsplit(target)
            if url.scheme or not url.path:
                continue
            resolved = (path.parent / unquote(url.path)).resolve()
            if not resolved.is_relative_to(root.resolve()) or not resolved.is_file():
                errors.append(f'Broken or external source target: {name} -> {target}')
            elif resolved.relative_to(root.resolve()).as_posix() not in packaged:
                errors.append(f'Linked target absent from ZIP: {name} -> {target}')
    guide = root / 'docs/navigation.md'
    if guide.is_file():
        references = feature_table_references(guide.read_text())
        for test in sorted(root.glob('test-*')):
            if test.is_file() and test.suffix in ('.cjs', '.py') and test.name not in references:
                errors.append(f'Missing test reference in docs/navigation.md: {test.name}')
    return errors


def main():
    spec = importlib.util.spec_from_file_location('packaging', ROOT / 'package-development.py')
    packaging = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(packaging)
    errors = validate(ROOT, packaging.REQUIRED)
    if errors:
        raise SystemExit('\n'.join(errors))
    print('Portable navigation and domain documents passed.')


if __name__ == '__main__':
    main()
