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
 * A module resolve hook that stands in for Moodle's AMD loader.
 *
 * The modules under amd/src import by Moodle's own names, such as core/str, which
 * mean nothing to node. Each one is answered here with a stub under stubs/, so a
 * module can be imported and exercised as it is written, without a build step.
 *
 * An unknown Moodle name is an error rather than an empty module: a named import
 * from an empty stub would fail anyway, and failing here says what to do about it.
 *
 * @copyright 2026 Roger Segú <rogersegu@gmail.com>
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const STUBS = {
    'core/ajax': './stubs/core_ajax.mjs',
    'core/notification': './stubs/core_notification.mjs',
    'core/str': './stubs/core_str.mjs',
    'core/templates': './stubs/core_templates.mjs',
};

const MOODLE = /^(core|core_[a-z]+|editor_tiny|tiny_[a-z]+|theme_[a-z]+)\//;

export const resolve = (specifier, context, next) => {
    if (Object.hasOwn(STUBS, specifier)) {
        return next(STUBS[specifier], {...context, parentURL: import.meta.url});
    }
    // One module names another the way the AMD loader expects, without the extension.
    if (/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier)) {
        return next(specifier + '.js', context);
    }
    if (MOODLE.test(specifier) || specifier === 'jquery') {
        throw new Error(
            `No stub for the Moodle module "${specifier}". Add one under tests/js/stubs/ `
            + 'and list it in tests/js/resolve_moodle.mjs.'
        );
    }
    return next(specifier, context);
};
