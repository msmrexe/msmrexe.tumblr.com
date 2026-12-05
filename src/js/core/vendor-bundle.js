/*
 * Vendor JS Bundle Loader
 * ----------------------
 * Loads jQuery v1.12.4, exposes it on window.$ / window.jQuery,
 * and initializes Tooltipster (v4.2.6 + follower + discovery) and PXU Photoset (v1.8.0).
 *
 * Original sources:
 * - jQuery:       https://ajax.googleapis.com/ajax/libs/jquery/1.12.4/jquery.min.js
 * - Tooltipster:  https://static.tumblr.com/kmw8hta/1WKpaiuda/tooltipster.main.min.js
 * - PXU Photoset: https://static.tumblr.com/kmw8hta/rVKpb21vn/pxuphotoset.min.js
 */

const jq = require('../../vendor/jquery-1.12.4.min.js');
window.$ = window.jQuery = jq;

require('../../vendor/tooltipster.main.min.js');
require('../../vendor/pxuphotoset.min.js');
