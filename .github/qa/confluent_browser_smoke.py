"""Checks the exact HTML in branded, installed browsers via Playwright."""
import argparse
import json
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

NAV_PAGES = (
    (r'^Overview$', r'Overview', r'Brokers online'),
    (r'^Brokers$', r'Brokers', r'Broker ID|Partitions led'),
    (r'^Topics$', r'Topics', r'mgm\.patron\.celebration'),
    (r'^Connect$', r'Connect', r'jdbc-source-mdh-celebration'),
    (r'^ksqlDB.*Flink', r'ksqlDB.*Flink|Stream processing', r'Run|SQL'),
    (r'^Consumers$', r'Consumer', r'mulesoft-celebration-consumer'),
    (r'^Schema Reg', r'Schema Registry', r'mgm\.patron\.celebration-value'),
    (r'^Security$', r'Security', r'sa-mulesoft|Service Accounts'),
    (r'^Cluster Settings$', r'Cluster Settings', r'pkc-mgm01\.simulated\.local:9092'),
)


def key_partition(key, count):
    value = 2166136261
    for ch in key.encode('utf-8'):
        value = (value ^ ch) * 16777619 % (2 ** 32)
    return value % count


def verify(page, url):
    errors = []
    requests = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda req: requests.append(req.url))
    response = page.goto(url, wait_until='load')
    if response:
        assert response.ok, f'HTTP {response.status} at {url}'
    expect(page).to_have_title('Confluent Platform (Simulator)')
    expect(page.get_by_text('Learning simulator. Not connected to MGM systems. Fake data only.', exact=True)).to_be_visible()
    main = page.locator('main')
    sidebar = page.get_by_role('navigation', name=re.compile('Simulator navigation'))
    for nav, heading, data in NAV_PAGES:
        sidebar.get_by_role('button', name=re.compile(nav, re.I)).click()
        expect(main.get_by_role('heading', name=re.compile(heading, re.I)).first).to_be_visible()
        expect(main).to_contain_text(re.compile(data, re.I))
    sidebar.get_by_role('button', name='Topics', exact=True).click()
    main.get_by_role('button', name=re.compile('Add topic', re.I)).click()
    dialog = page.get_by_role('dialog')
    dialog.get_by_label(re.compile('Topic name', re.I)).fill('qa.browser')
    dialog.get_by_label(re.compile('Number of partitions|Partitions', re.I)).fill('3')
    dialog.get_by_role('button', name=re.compile('Create with defaults|^Create topic$', re.I)).click()
    topic = main.get_by_role('button', name='qa.browser', exact=True)
    if topic.is_visible():
        topic.click()
    expect(main.get_by_role('heading', name='qa.browser', exact=True)).to_be_visible()
    main.get_by_text('Messages', exact=True).first.click()
    main.get_by_role('button', name=re.compile('Produce a new message', re.I)).click()
    dialog.get_by_label(re.compile('^Key', re.I)).fill('測試😀')
    dialog.get_by_label(re.compile('^Value', re.I)).fill(json.dumps({'message': 'browser smoke'}))
    dialog.get_by_role('button', name=re.compile('^Produce(?: message)?$', re.I)).click()
    row = main.get_by_role('row', name=re.compile('browser smoke'))
    expect(row).to_be_visible()
    cells = row.get_by_role('cell').all_text_contents()
    assert cells[1:3] == [str(key_partition('測試😀', 3)), '0'], cells
    page.reload()
    sidebar.get_by_role('button', name='Topics', exact=True).click()
    expect(main.get_by_text('qa.browser', exact=True).first).to_be_visible()
    page.get_by_role('button', name='Reset Lab', exact=True).click()
    confirmation = page.get_by_role('dialog').get_by_role('button', name=re.compile('Reset', re.I))
    if confirmation.is_visible():
        confirmation.click()
    sidebar.get_by_role('button', name='Topics', exact=True).click()
    expect(main.get_by_text('qa.browser', exact=True)).to_have_count(0)
    expect(main).to_contain_text('mgm.patron.celebration')
    assert not errors, errors
    assert set(requests) <= {url, 'data:,'}, requests
    assert not re.search(r'\b(?:NaN|undefined)\b', page.locator('body').inner_text())
    width = page.locator('html').evaluate('(el) => [el.scrollWidth, innerWidth]')
    assert width[0] <= width[1] + 1, width


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--file', type=Path, required=True)
    parser.add_argument('--http')
    parser.add_argument('--chrome')
    parser.add_argument('--edge')
    options = parser.parse_args()
    assert options.file.stat().st_size <= 400_000
    with sync_playwright() as p:
        for name, channel, binary in [('Chrome', 'chrome', options.chrome),
                                      ('Edge', 'msedge', options.edge)]:
            launch = {'executable_path': binary} if binary else {'channel': channel}
            with p.chromium.launch(headless=True, **launch) as browser:
                for url in filter(None, (options.file.resolve().as_uri(), options.http)):
                    with browser.new_context(viewport={'width': 1024, 'height': 960}) as context:
                        page = context.new_page()
                        page.set_default_timeout(6000)
                        print(f'Testing {name} {browser.version} at {url}', flush=True)
                        verify(page, url)
                        print(f'PASS {name} {browser.version} at {url}: 9 navigation pages, create, Unicode produce, reload, reset, console, network, 1024px', flush=True)


if __name__ == '__main__':
    main()
