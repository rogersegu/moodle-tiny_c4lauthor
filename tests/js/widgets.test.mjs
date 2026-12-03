// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU GPL for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * What the controls of a tabs component do to the document and to the caret.
 *
 * @copyright 2026 Roger Segú <rogersegu@gmail.com>
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {test, describe} from 'node:test';
import assert from 'node:assert/strict';
import {makeDocument} from './dom.mjs';
import {attach} from '../../amd/src/editor_widgets.js';

const TABS = '<div class="c4lv-tabs">'
    + '<div class="c4l-tab"><p class="c4l-tab-title">Tab 1</p>'
    + '<div class="c4l-tab-content"><p>Content tab 1.</p></div></div>'
    + '<div class="c4l-tab"><p class="c4l-tab-title">Tab 2</p>'
    + '<div class="c4l-tab-content"><p>Content tab 2.</p></div></div>'
    + '</div>'
    + '<p id="after">The paragraph the author was not looking at.</p>';

/**
 * An editor with just enough of one to run the widget handlers.
 *
 * @param {string} html
 * @returns {Object} The editor, and the document it is over.
 */
const makeEditor = (html) => {
    const {doc, root} = makeDocument(html);
    // The module watches a tab's titles through a MutationObserver taken from the
    // global scope, which in a browser is the window the editor runs in. Here the
    // document is jsdom's and the global scope is node's, so it has to be lent one.
    globalThis.MutationObserver = doc.defaultView.MutationObserver;
    const selected = [];
    const editor = {
        getDoc: () => doc,
        getBody: () => root,
        on: () => {},
        off: () => {},
        nodeChanged: () => {},
        undoManager: {add: () => {}},
        selection: {
            select: (node, contents) => selected.push({node, contents}),
            setCursorLocation: (node) => selected.push({node, contents: false}),
        },
        ui: {registry: {getAll: () => ({buttons: {}})}},
    };
    return {editor, doc, root, selected};
};

/**
 * Click a control the way the author does.
 *
 * @param {Object} doc
 * @param {HTMLElement} root
 * @param {string} action
 */
const clickControl = (doc, root, action) => {
    const target = root.querySelector(`[data-c4l-action="${action}"]`);
    assert.ok(target, `the control ${action} should be on the page`);
    target.dispatchEvent(new doc.defaultView.MouseEvent('click', {bubbles: true}));
};

describe('the tabs controls', () => {
    test('adding a tab leaves the caret in the tab it added', async() => {
        const {editor, doc, root, selected} = makeEditor(TABS);
        await attach(editor);

        clickControl(doc, root, 'tabs-add');

        const tabs = Array.from(root.querySelectorAll('.c4lv-tabs > .c4l-tab'));
        assert.equal(tabs.length, 3);

        // Not the paragraph underneath, which is where the editor would otherwise
        // scroll to, taking the component off the top of the screen with it.
        assert.equal(selected.length, 1);
        assert.equal(selected[0].node, tabs[2].querySelector('.c4l-tab-title'));
        // Its contents, so that typing replaces the name it was given.
        assert.equal(selected[0].contents, true);
    });

    test('the tab it added is the one on show', async() => {
        const {editor, doc, root} = makeEditor(TABS);
        await attach(editor);

        clickControl(doc, root, 'tabs-add');

        const tabs = Array.from(root.querySelectorAll('.c4lv-tabs > .c4l-tab'));
        assert.equal(tabs[2].hasAttribute('data-c4l-active'), true);
        assert.equal(tabs[0].hasAttribute('data-c4l-active'), false);
    });

    test('a change brings the component back into view', async() => {
        const {editor, doc, root} = makeEditor(TABS);
        await attach(editor);
        const component = root.querySelector('.c4lv-tabs');

        // jsdom lays nothing out, so the geometry is the one the test states:
        // a component whose top has gone off the top of the window.
        component.getBoundingClientRect = () => ({top: -120, bottom: 300, height: 420});
        const scrolled = [];
        doc.defaultView.scrollBy = (x, y) => scrolled.push(y);

        clickControl(doc, root, 'tabs-add');

        // Up by what it is short of the margin, and no further.
        assert.deepEqual(scrolled, [-136]);
    });

    test('a change leaves a component that is already in view alone', async() => {
        const {editor, doc, root} = makeEditor(TABS);
        await attach(editor);
        const component = root.querySelector('.c4lv-tabs');

        component.getBoundingClientRect = () => ({top: 100, bottom: 400, height: 300});
        const scrolled = [];
        doc.defaultView.scrollBy = (x, y) => scrolled.push(y);

        clickControl(doc, root, 'tabs-add');

        assert.deepEqual(scrolled, []);
    });

    test('deleting a tab moves no caret', async() => {
        const {editor, doc, root, selected} = makeEditor(TABS);
        await attach(editor);

        clickControl(doc, root, 'tabs-delete');

        assert.equal(root.querySelectorAll('.c4lv-tabs > .c4l-tab').length, 1);
        assert.equal(selected.length, 0);
    });

    test('the last tab cannot be deleted', async() => {
        const {editor, doc, root} = makeEditor(
            '<div class="c4lv-tabs"><div class="c4l-tab"><p class="c4l-tab-title">Tab 1</p>'
            + '<div class="c4l-tab-content"><p>Content tab 1.</p></div></div></div>'
        );
        await attach(editor);

        clickControl(doc, root, 'tabs-delete');

        assert.equal(root.querySelectorAll('.c4lv-tabs > .c4l-tab').length, 1);
    });
});
