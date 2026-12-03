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
 * A document for a test to work on.
 *
 * @copyright 2026 Roger Segú <rogersegu@gmail.com>
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

// jsdom is held at 26: from 27 on it needs require() of an ES module, which the node
// that Moodle pins for its own build does not do.
import {JSDOM} from 'jsdom';

/**
 * Build a document holding the given body, and put on the globals that the
 * modules reach for without being handed them: a tree walker asks for
 * NodeFilter, the guards parse the editor's content with DOMParser, and the
 * editor's own document is always window.document.
 *
 * @param {string} html The body of the document.
 * @returns {object} The window, its document, and the first element of the body.
 */
export const makeDocument = (html) => {
    const dom = new JSDOM('<body><div id="editor">' + html + '</div></body>');
    global.window = dom.window;
    global.document = dom.window.document;
    global.NodeFilter = dom.window.NodeFilter;
    global.Node = dom.window.Node;
    global.DOMParser = dom.window.DOMParser;
    return {
        window: dom.window,
        doc: dom.window.document,
        root: dom.window.document.getElementById('editor'),
    };
};
