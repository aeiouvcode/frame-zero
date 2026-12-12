# The boot control: three attempts, two of which looked like a control

Written after the deploy, because a future reader will otherwise spend the same hour.

`prep/browser-audit.js` requires `window.__FZ_BOOTED === true`. The question the control has to answer is not "does
the flag exist" but "does the flag track the boot" - and only one of these three attempts answers it.

## Attempt 1 - point the audit at an older build (dd7562a)

Result: failed, correctly, with "the page did not finish booting".

Why it proves nothing: dd7562a does not contain the flag at all. The control shows the assertion fires when the
flag is ABSENT, which is not the same property. It is the same shape as a no-op mutation: the check ran, returned a
plausible failure, and never tested what it claimed to.

## Attempt 2 - inject a syntax error into the script

Result: failed, with four assertions down including the boot flag - and for entirely the wrong reason.

The CSP pins the script by sha256, so editing the script without re-running `prep/build-pin.js` makes the browser
refuse to execute it. Nothing ran at all, so of course the flag was never set. A blank page and a mid-boot death
produce the same reading here; the control cannot tell them apart.

## Attempt 3 - a runtime throw at the very end of the script

Result: PASSED. That is correct behaviour, not a false pass.

The throw landed after `boot()` had returned, so the boot really had completed and the flag really was set. A
control that passes because the build is fine is not evidence about the control.

## The control that works - a throw in place of the flag

`prep/boot-control.js` copies the current tree, replaces `window.__FZ_BOOTED = true;` with a throw, re-runs
`build-pin.js` so the script is actually executed, and requires the audit to fail the BOOT assertion while PASSING
the ENGINE assertion:

    FAIL B1b the page reports a COMPLETED boot
    browser: 4 passed, 1 failed
    control: exit 1, boot assertion failed true, engine assertion passed true

That is the only shape that separates a live page from a page that ran most of its boot and never finished it, which
is the case `typeof FZ.engine.Engine === 'object'` cannot see.

## The rule

A control must be able to fail for the reason it exists for. If the build under test differs from the real one in
more than the one thing being tested - a stale CSP pin, a change that lands after the code path in question - the
result says nothing about that one thing.
