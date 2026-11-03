<?php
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
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

namespace tiny_c4lauthor;

/**
 * Hook listeners for the C4L Author plugin.
 *
 * @package    tiny_c4lauthor
 * @copyright  2026 Roger Segú <rogersegu@gmail.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class hook_listener {
    /**
     * Mark the page so the stylesheet can give the content area its own surface.
     *
     * The styles cannot decide this themselves: Moodle aggregates each plugin's
     * styles.css into the theme stylesheet once and caches it, so the rule is always
     * present and this attribute is what selects the pages it applies to. Same
     * mechanism theme_boost uses for data-bs-theme.
     *
     * @param \core\hook\output\before_html_attributes $hook The hook being dispatched.
     */
    public static function before_html_attributes(\core\hook\output\before_html_attributes $hook): void {
        global $CFG, $PAGE;

        if (!get_config('tiny_c4lauthor', 'pageframe')) {
            return;
        }

        // The grey page background this compensates for arrived in 5.3. Earlier
        // versions render the content area white already, so framing it would only
        // add a shadow where nothing needs lifting.
        if ((int) $CFG->branch < 503) {
            return;
        }

        // Activities and resources only. Course pages, the dashboard and the site
        // home are laid out differently and are not what the components sit on.
        if (!isset($PAGE) || $PAGE->context->contextlevel !== CONTEXT_MODULE) {
            return;
        }

        // The value carries which edge the administrator chose, so the stylesheet can
        // hold both treatments and select between them.
        $style = get_config('tiny_c4lauthor', 'pageframestyle');
        $hook->add_attribute('data-c4l-framed', $style === 'border' ? 'border' : 'shadow');
    }
}
