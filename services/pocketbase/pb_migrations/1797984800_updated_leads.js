/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3705076665")

  // Allow public view by record ID (order confirmation page)
  collection.viewRule = ""

  // Extend status values
  const statusField = collection.fields.getByName("status")
  statusField.values = ["new", "progress", "ordered", "paid", "done", "cancelled"]

  // Add cart (JSON array of order items)
  collection.fields.addAt(9, new Field({
    "hidden": false,
    "id": "json1234567890",
    "maxSize": 0,
    "name": "cart",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  // Add totalByn (amount to pay)
  collection.fields.addAt(10, new Field({
    "hidden": false,
    "id": "number1234567890",
    "max": null,
    "min": null,
    "name": "totalByn",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  // Add notes (internal admin notes)
  collection.fields.addAt(11, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text1234567890",
    "max": 0,
    "min": 0,
    "name": "notes",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3705076665")

  collection.viewRule = "@request.auth.id != \"\""

  const statusField = collection.fields.getByName("status")
  statusField.values = ["new", "progress", "done"]

  collection.fields.removeById("json1234567890")
  collection.fields.removeById("number1234567890")
  collection.fields.removeById("text1234567890")

  return app.save(collection)
})
