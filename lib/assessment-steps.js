// OKF-TOGAF#307: where the dimension in view stands among a model's own, for the phone's arrows. `before` and
// `after` are the ids either side of it, or null at an end. An id that is not the model's counts as the first,
// so the arrows always lead somewhere.
function placeOf(ids, id) {
  const i = Math.max(0, ids.indexOf(id));
  return { at: i + 1, of: ids.length, before: i > 0 ? ids[i - 1] : null, after: i < ids.length - 1 ? ids[i + 1] : null };
}

module.exports = { placeOf };
