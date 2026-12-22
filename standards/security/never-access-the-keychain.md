# Never Access The Keychain

Never access the director's keychain, or any credential store of the system: the macOS keychain, Windows Credential Manager, the Secret Service of Linux, KWallet or `pass`. Do not run `security find-internet-password`, `security dump-keychain`, `cmdkey /list`, `secret-tool lookup` or any other query of such a store, and do not script around them. Every credential store is a hard boundary.

## Why

A system's credential store holds a person's private secrets. Probing it is an intrusion.

## How To Apply

- A secret a task needs is set up as [Keep Secrets Away From Agents](keep-secrets-away-from-agents.md) says, never taken from a credential store.

## Related

- [Keep Secrets Away From Agents](keep-secrets-away-from-agents.md)
- [General Working Rules](../behavior/general-working-rules.md)
