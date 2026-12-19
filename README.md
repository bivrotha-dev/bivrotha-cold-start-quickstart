# Cold-start demo

A first-time visitor who allows network personalization sees network-derived interests on their
very first page, before they have any events on this site (spec PRO-5).

```bash
BIVROTHA_PROPERTY_ID=<property uuid> \
BIVROTHA_API_KEY=<property secret, bvk_...> \
BIVROTHA_PROPERTY_KEY=<public key, bvp_...> \
node server.js
```

Open http://localhost:3000, tick **Allow network personalization**, press the button.

What you need for interests to appear:

- The property's sharing mode is `network` or `collab` (`PUT /api/v1/properties/{id}`).
- The visitor is known elsewhere on the network: they visited another network site that linked
  them by Network-ID handoff or a contact token, and granted `network_contribution` there. Two of
  your own properties on different domains, both in `network` mode, are enough to try it.
- This visit grants `personalization_network` (the server records it through the consent API;
  in production your consent management platform sends it as a signed receipt).

Each interest shows `source: network` and an explanation row (`?explain=1`) with the time of the
newest network signal; events from other sites are never shown. `access.networkArm` is `network`:
cold-start visitors are never put in the network holdout. Without network consent the list is
empty and `access.network` is `false`.

The property secret stays on the server; the page holds only the public key, which can read the
current visitor and nothing else.
