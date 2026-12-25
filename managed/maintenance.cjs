/*
Copyright Eemeli Aro <eemeli@gmail.com>

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

MIT License

Copyright (c) 2026 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/yaml/dist/nodes/identity.js"(exports2) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
    var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
    var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
    var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
    var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
    var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
    exports2.ALIAS = ALIAS;
    exports2.DOC = DOC;
    exports2.MAP = MAP;
    exports2.NODE_TYPE = NODE_TYPE;
    exports2.PAIR = PAIR;
    exports2.SCALAR = SCALAR;
    exports2.SEQ = SEQ;
    exports2.hasAnchor = hasAnchor;
    exports2.isAlias = isAlias;
    exports2.isCollection = isCollection;
    exports2.isDocument = isDocument;
    exports2.isMap = isMap;
    exports2.isNode = isNode;
    exports2.isPair = isPair;
    exports2.isScalar = isScalar;
    exports2.isSeq = isSeq;
  }
});

// node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/yaml/dist/visit.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        visit_(null, node, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    function visit_(key, node, visitor, path16) {
      const ctrl = callVisitor(key, node, visitor, path16);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path16, ctrl);
        return visit_(key, ctrl, visitor, path16);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path16 = Object.freeze(path16.concat(node));
          for (let i2 = 0; i2 < node.items.length; ++i2) {
            const ci = visit_(i2, node.items[i2], visitor, path16);
            if (typeof ci === "number")
              i2 = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i2, 1);
              i2 -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path16 = Object.freeze(path16.concat(node));
          const ck = visit_("key", node.key, visitor, path16);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = visit_("value", node.value, visitor, path16);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path16) {
      const ctrl = await callVisitor(key, node, visitor, path16);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path16, ctrl);
        return visitAsync_(key, ctrl, visitor, path16);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path16 = Object.freeze(path16.concat(node));
          for (let i2 = 0; i2 < node.items.length; ++i2) {
            const ci = await visitAsync_(i2, node.items[i2], visitor, path16);
            if (typeof ci === "number")
              i2 = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i2, 1);
              i2 -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path16 = Object.freeze(path16.concat(node));
          const ck = await visitAsync_("key", node.key, visitor, path16);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = await visitAsync_("value", node.value, visitor, path16);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node, visitor, path16) {
      if (typeof visitor === "function")
        return visitor(key, node, path16);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path16);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path16);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path16);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path16);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path16);
      return void 0;
    }
    function replaceNode(key, path16, node) {
      const parent = path16[path16.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node;
        else
          parent.value = node;
      } else if (identity.isDocument(parent)) {
        parent.contents = node;
      } else {
        const pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports2.visit = visit;
    exports2.visitAsync = visitAsync;
  }
});

// node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/yaml/dist/doc/directives.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version] = parts;
            if (version === "1.1" || version === "1.2") {
              this.yaml.version = version;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version);
              onError(6, `Unsupported YAML version ${version}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!") {
          onError(`Not a valid tag: ${source}`);
          return null;
        }
        if (source[1] === "<") {
          const verbatim = source.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
            return null;
          }
          if (source[source.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error) {
            onError(String(error));
            return null;
          }
        }
        if (handle === "!")
          return source;
        onError(`Could not resolve tag: ${source}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit.visit(doc.contents, (_key, node) => {
            if (identity.isNode(node) && node.tag)
              tags[node.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports2.Directives = Directives;
  }
});

// node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/yaml/dist/doc/anchors.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    function anchorIsValid(anchor) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
        const sa = JSON.stringify(anchor);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root2) {
      const anchors = /* @__PURE__ */ new Set();
      visit.visit(root2, {
        Value(_key, node) {
          if (node.anchor)
            anchors.add(node.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i2 = 1; true; ++i2) {
        const name = `${prefix}${i2}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor);
          return anchor;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source of aliasObjects) {
            const ref = sourceObjects.get(source);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error = new Error("Failed to resolve repeated object (this should not happen)");
              error.source = source;
              throw error;
            }
          }
        },
        sourceObjects
      };
    }
    exports2.anchorIsValid = anchorIsValid;
    exports2.anchorNames = anchorNames;
    exports2.createNodeAnchors = createNodeAnchors;
    exports2.findNewAnchor = findNewAnchor;
  }
});

// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/yaml/dist/doc/applyReviver.js"(exports2) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i2 = 0, len = val.length; i2 < len; ++i2) {
            const v0 = val[i2];
            const v1 = applyReviver(reviver, val, String(i2), v0);
            if (v1 === void 0)
              delete val[i2];
            else if (v1 !== v0)
              val[i2] = v1;
          }
        } else if (val instanceof Map) {
          for (const k of Array.from(val.keys())) {
            const v0 = val.get(k);
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              val.delete(k);
            else if (v1 !== v0)
              val.set(k, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              delete val[k];
            else if (v1 !== v0)
              val[k] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports2.applyReviver = applyReviver;
  }
});

// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/yaml/dist/nodes/toJS.js"(exports2) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i2) => toJS(v, String(i2), ctx));
      if (value && typeof value.toJSON === "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data);
        ctx.onCreate = (res2) => {
          data.res = res2;
          delete ctx.onCreate;
        };
        const res = value.toJSON(arg, ctx);
        if (ctx.onCreate)
          ctx.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx?.keep)
        return Number(value);
      return value;
    }
    exports2.toJS = toJS;
  }
});

// node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/yaml/dist/nodes/Node.js"(exports2) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports2.NodeBase = NodeBase;
  }
});

// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/yaml/dist/nodes/Alias.js"(exports2) {
    "use strict";
    var anchors = require_anchors();
    var visit = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source) {
        super(identity.ALIAS);
        this.source = source;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx?.aliasResolveCache) {
          nodes = ctx.aliasResolveCache;
        } else {
          nodes = [];
          visit.visit(doc, {
            Node: (_key, node) => {
              if (identity.isAlias(node) || identity.hasAnchor(node))
                nodes.push(node);
            }
          });
          if (ctx)
            ctx.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node of nodes) {
          if (node === this)
            break;
          if (node.anchor === this.source)
            found = node;
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        const { anchors: anchors2, doc, maxAliasCount } = ctx;
        const source = this.resolve(doc, ctx);
        if (!source) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        let data = anchors2.get(source);
        if (!data) {
          toJS.toJS(source, null, ctx);
          data = anchors2.get(source);
        }
        if (data?.res === void 0) {
          const msg = "This should not happen: Alias anchor was not resolved?";
          throw new ReferenceError(msg);
        }
        if (maxAliasCount >= 0) {
          data.count += 1;
          if (data.aliasCount === 0)
            data.aliasCount = getAliasCount(doc, source, anchors2);
          if (data.count * data.aliasCount > maxAliasCount) {
            const msg = "Excessive alias count indicates a resource exhaustion attack";
            throw new ReferenceError(msg);
          }
        }
        return data.res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx) {
          anchors.anchorIsValid(this.source);
          if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        const source = node.resolve(doc);
        const anchor = anchors2 && source && anchors2.get(source);
        return anchor ? anchor.count * anchor.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (const item of node.items) {
          const c = getAliasCount(doc, item, anchors2);
          if (c > count)
            count = c;
        }
        return count;
      } else if (identity.isPair(node)) {
        const kc = getAliasCount(doc, node.key, anchors2);
        const vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports2.Alias = Alias;
  }
});

// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/yaml/dist/nodes/Scalar.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports2.Scalar = Scalar;
    exports2.isScalarValue = isScalarValue;
  }
});

// node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/yaml/dist/doc/createNode.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match = tags.filter((t) => t.tag === tagName);
        const tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        map.items.push(value);
        return map;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node2 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node2;
          return node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx.onTagObj;
      }
      const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      if (tagName)
        node.tag = tagName;
      else if (!tagObj.default)
        node.tag = tagObj.tag;
      if (ref)
        ref.node = node;
      return node;
    }
    exports2.createNode = createNode;
  }
});

// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/yaml/dist/nodes/Collection.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path16, value) {
      let v = value;
      for (let i2 = path16.length - 1; i2 >= 0; --i2) {
        const k = path16[i2];
        if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
          const a = [];
          a[k] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k, v]]);
        }
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path16) => path16 == null || typeof path16 === "object" && !!path16[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path16, value) {
        if (isEmptyPath(path16))
          this.add(value);
        else {
          const [key, ...rest] = path16;
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path16) {
        const [key, ...rest] = path16;
        if (rest.length === 0)
          return this.delete(key);
        const node = this.get(key, true);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path16, keepScalar) {
        const [key, ...rest] = path16;
        const node = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node) ? node.value : node;
        else
          return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return false;
          const n = node.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path16) {
        const [key, ...rest] = path16;
        if (rest.length === 0)
          return this.has(key);
        const node = this.get(key, true);
        return identity.isCollection(node) ? node.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path16, value) {
        const [key, ...rest] = path16;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports2.Collection = Collection;
    exports2.collectionFromPath = collectionFromPath;
    exports2.isEmptyPath = isEmptyPath;
  }
});

// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyComment.js"(exports2) {
    "use strict";
    var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      if (/^\n+$/.test(comment))
        return comment.substring(1);
      return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
    exports2.indentComment = indentComment;
    exports2.lineComment = lineComment;
    exports2.stringifyComment = stringifyComment;
  }
});

// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/yaml/dist/stringify/foldFlowLines.js"(exports2) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text;
      if (lineWidth < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text.length <= endStep)
        return text;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i2 = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i2 = consumeMoreIndentedLines(text, i2, indent.length);
        if (i2 !== -1)
          end = i2 + endStep;
      }
      for (let ch; ch = text[i2 += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i2;
          switch (text[i2 + 1]) {
            case "x":
              i2 += 3;
              break;
            case "u":
              i2 += 5;
              break;
            case "U":
              i2 += 9;
              break;
            default:
              i2 += 1;
          }
          escEnd = i2;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i2 = consumeMoreIndentedLines(text, i2, indent.length);
          end = i2 + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text[i2 + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i2;
          }
          if (i2 >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text[i2 += 1];
                overflow = true;
              }
              const j = i2 > escEnd + 1 ? i2 - 2 : escStart - 1;
              if (escapedFolds[j])
                return text;
              folds.push(j);
              escapedFolds[j] = true;
              end = j + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text;
      if (onFold)
        onFold();
      let res = text.slice(0, folds[0]);
      for (let i3 = 0; i3 < folds.length; ++i3) {
        const fold = folds[i3];
        const end2 = folds[i3 + 1] || text.length;
        if (fold === 0)
          res = `
${indent}${text.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text[fold]}\\`;
          res += `
${indent}${text.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text, i2, indent) {
      let end = i2;
      let start = i2 + 1;
      let ch = text[start];
      while (ch === " " || ch === "	") {
        if (i2 < start + indent) {
          ch = text[++i2];
        } else {
          do {
            ch = text[++i2];
          } while (ch && ch !== "\n");
          end = i2;
          start = i2 + 1;
          ch = text[start];
        }
      }
      return end;
    }
    exports2.FOLD_BLOCK = FOLD_BLOCK;
    exports2.FOLD_FLOW = FOLD_FLOW;
    exports2.FOLD_QUOTED = FOLD_QUOTED;
    exports2.foldFlowLines = foldFlowLines;
  }
});

// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyString.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    });
    var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
    function lineLengthOverLimit(str, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return false;
      const limit = lineWidth - indentLength;
      const strLen = str.length;
      if (strLen <= limit)
        return false;
      for (let i2 = 0, start = 0; i2 < strLen; ++i2) {
        if (str[i2] === "\n") {
          if (i2 - start > limit)
            return true;
          start = i2 + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx) {
      const json2 = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json2;
      const { implicitKey } = ctx;
      const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      let str = "";
      let start = 0;
      for (let i2 = 0, ch = json2[i2]; ch; ch = json2[++i2]) {
        if (ch === " " && json2[i2 + 1] === "\\" && json2[i2 + 2] === "n") {
          str += json2.slice(start, i2) + "\\ ";
          i2 += 1;
          start = i2;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json2[i2 + 1]) {
            case "u":
              {
                str += json2.slice(start, i2);
                const code = json2.substr(i2 + 2, 4);
                switch (code) {
                  case "0000":
                    str += "\\0";
                    break;
                  case "0007":
                    str += "\\a";
                    break;
                  case "000b":
                    str += "\\v";
                    break;
                  case "001b":
                    str += "\\e";
                    break;
                  case "0085":
                    str += "\\N";
                    break;
                  case "00a0":
                    str += "\\_";
                    break;
                  case "2028":
                    str += "\\L";
                    break;
                  case "2029":
                    str += "\\P";
                    break;
                  default:
                    if (code.substr(0, 2) === "00")
                      str += "\\x" + code.substr(2);
                    else
                      str += json2.substr(i2, 6);
                }
                i2 += 5;
                start = i2 + 1;
              }
              break;
            case "n":
              if (implicitKey || json2[i2 + 2] === '"' || json2.length < minMultiLineLength) {
                i2 += 1;
              } else {
                str += json2.slice(start, i2) + "\n\n";
                while (json2[i2 + 2] === "\\" && json2[i2 + 3] === "n" && json2[i2 + 4] !== '"') {
                  str += "\n";
                  i2 += 2;
                }
                str += indent;
                if (json2[i2 + 2] === " ")
                  str += "\\";
                i2 += 1;
                start = i2 + 1;
              }
              break;
            default:
              i2 += 1;
          }
      }
      str = start ? str + json2.slice(start) : json2;
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function quotedString(value, ctx) {
      const { singleQuote } = ctx.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx);
      }
      const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment) {
        header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx, onComment, onChompKeep) {
      const { type, value } = item;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item, ctx, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx.forceBlockIndent = true;
          return blockString(item, ctx, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx);
        }
      }
      const str = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
        const { compat, tags } = ctx.doc.schema;
        if (tags.some(test) || compat?.some(test))
          return quotedString(value, ctx);
      }
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function stringifyString(item, ctx, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx;
      const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
      let { type } = item;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports2.stringifyString = stringifyString;
  }
});

// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/yaml/dist/stringify/stringify.js"(exports2) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
        inFlow,
        options: opt
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        const match = tags.filter((t) => t.tag === item.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item.format) ?? match[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          const testMatch = match.filter((t) => t.test);
          if (testMatch.length > 0)
            match = testMatch;
        }
        tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
      } else {
        obj = item;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      if (anchor && anchors.anchorIsValid(anchor)) {
        anchors$1.add(anchor);
        props.push(`&${anchor}`);
      }
      const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item, ctx, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx.doc.directives)
          return item.toString(ctx);
        if (ctx.resolvedAliases?.has(item)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx.resolvedAliases)
            ctx.resolvedAliases.add(item);
          else
            ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
          item = item.resolve(ctx.doc);
        }
      }
      let tagObj = void 0;
      const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
      const props = stringifyProps(node, tagObj, ctx);
      if (props.length > 0)
        ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
      const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
      if (!props)
        return str;
      return identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}`;
    }
    exports2.createStringifyContext = createStringifyContext;
    exports2.stringify = stringify;
  }
});

// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyPair.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx.inFlow && str.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str === "" ? "?" : explicitKey ? `? ${str}` : str;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str = `? ${str}`;
        if (keyComment && !keyCommentDone) {
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        str = `? ${str}
${indent}:`;
      } else {
        str = `${str}:`;
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx.indentAtStart = str.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx.indent = ctx.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        if (valueStr === "" && !ctx.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str += ws + valueStr;
      if (ctx.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str;
    }
    exports2.stringifyPair = stringifyPair;
  }
});

// node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/yaml/dist/log.js"(exports2) {
    "use strict";
    var node_process = require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports2.debug = debug;
    exports2.warn = warn;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (identity.isSeq(source))
        for (const it of source.items)
          mergeValue(ctx, map, it);
      else if (Array.isArray(source))
        for (const it of source)
          mergeValue(ctx, map, it);
      else
        mergeValue(ctx, map, source);
    }
    function mergeValue(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source.toJSON(null, ctx, Map);
      for (const [key, value2] of srcMap) {
        if (map instanceof Map) {
          if (!map.has(key))
            map.set(key, value2);
        } else if (map instanceof Set) {
          map.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map, key)) {
          Object.defineProperty(map, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports2.addMergeToJSMap = addMergeToJSMap;
    exports2.isMergeKey = isMergeKey;
    exports2.merge = merge;
  }
});

// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports2) {
    "use strict";
    var log = require_log();
    var merge = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map, value);
      else if (merge.isMergeKey(ctx, key))
        merge.addMergeToJSMap(ctx, map, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx);
        if (map instanceof Map) {
          map.set(jsKey, toJS.toJS(value, jsKey, ctx));
        } else if (map instanceof Set) {
          map.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx);
          const jsValue = toJS.toJS(value, stringKey, ctx);
          if (stringKey in map)
            Object.defineProperty(map, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        const strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node of ctx.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports2.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/yaml/dist/nodes/Pair.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx) {
      const k = createNode.createNode(key, void 0, ctx);
      const v = createNode.createNode(value, void 0, ctx);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_, ctx) {
        const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports2.Pair = Pair;
    exports2.createPair = createPair;
  }
});

// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyCollection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      const flow = ctx.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx;
      const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i2 = 0; i2 < items.length; ++i2) {
        const item = items[i2];
        let comment2 = null;
        if (identity.isNode(item)) {
          if (!chompKeep && item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
          if (item.comment)
            comment2 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str2 = stringify.stringify(item, itemCtx, () => comment2 = null, () => chompKeep = true);
        if (comment2)
          str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment2));
        if (chompKeep && comment2)
          chompKeep = false;
        lines.push(blockItemPrefix + str2);
      }
      let str;
      if (lines.length === 0) {
        str = flowChars.start + flowChars.end;
      } else {
        str = lines[0];
        for (let i2 = 1; i2 < lines.length; ++i2) {
          const line = lines[i2];
          str += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment) {
        str += "\n" + stringifyComment.indentComment(commentString(comment), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i2 = 0; i2 < items.length; ++i2) {
        const item = items[i2];
        let comment = null;
        if (identity.isNode(item)) {
          if (item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, false);
          if (item.comment)
            comment = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item.value) ? item.value : null;
          if (iv) {
            if (iv.comment)
              comment = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item.value == null && ik?.comment) {
            comment = ik.comment;
          }
        }
        if (comment)
          reqNewline = true;
        let str = stringify.stringify(item, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
        if (i2 < items.length - 1) {
          str += ",";
        } else if (ctx.options.trailingComma) {
          if (ctx.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
          }
          if (reqNewline) {
            str += ",";
          }
        }
        if (comment)
          str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
        lines.push(str);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
        }
        if (reqNewline) {
          let str = start;
          for (const line of lines)
            str += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep)
        comment = comment.replace(/^\n+/, "");
      if (comment) {
        const ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports2.stringifyCollection = stringifyCollection;
  }
});

// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLMap.js"(exports2) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k = identity.isScalar(key) ? key.value : key;
      for (const it of items) {
        if (identity.isPair(it)) {
          if (it.key === key || it.key === k)
            return it;
          if (identity.isScalar(it.key) && it.key.value === k)
            return it;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        const { keepUndefined, replacer } = ctx;
        const map = new this(schema);
        const add = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map.items.sort(schema.sortMapEntries);
        }
        return map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i2 = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          if (i2 === -1)
            this.items.push(_pair);
          else
            this.items.splice(i2, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it = findPair(this.items, key);
        if (!it)
          return false;
        const del = this.items.splice(this.items.indexOf(it), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it = findPair(this.items, key);
        const node = it?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx, Type) {
        const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const item of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map, item);
        return map;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (const item of this.items) {
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        }
        if (!ctx.allNullValues && this.hasAllNullValues(false))
          ctx = Object.assign({}, ctx, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports2.YAMLMap = YAMLMap;
    exports2.findPair = findPair;
  }
});

// node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/yaml/dist/schema/common/map.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        if (!identity.isMap(map2))
          onError("Expected a mapping for this tag");
        return map2;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports2.map = map;
  }
});

// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLSeq.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_, ctx) {
        const seq = [];
        if (ctx?.onCreate)
          ctx.onCreate(seq);
        let i2 = 0;
        for (const item of this.items)
          seq.push(toJS.toJS(item, String(i2++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx) {
        const { replacer } = ctx;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i2 = 0;
          for (let it of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it : String(i2++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode.createNode(it, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports2.YAMLSeq = YAMLSeq;
  }
});

// node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/yaml/dist/schema/common/seq.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports2.seq = seq;
  }
});

// node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/yaml/dist/schema/common/string.js"(exports2) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str) => str,
      stringify(item, ctx, onComment, onChompKeep) {
        ctx = Object.assign({ actualString: true }, ctx);
        return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
      }
    };
    exports2.string = string;
  }
});

// node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/yaml/dist/schema/common/null.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
    };
    exports2.nullTag = nullTag;
  }
});

// node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/yaml/dist/schema/core/bool.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
      stringify({ source, value }, ctx) {
        if (source && boolTag.test.test(source)) {
          const sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports2.boolTag = boolTag;
  }
});

// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyNumber.js"(exports2) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i2 = n.indexOf(".");
        if (i2 < 0) {
          i2 = n.length;
          n += ".";
        }
        let d = minFractionDigits - (n.length - i2 - 1);
        while (d-- > 0)
          n += "0";
      }
      return n;
    }
    exports2.stringifyNumber = stringifyNumber;
  }
});

// node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/yaml/dist/schema/core/float.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str));
        const dot = str.indexOf(".");
        if (dot !== -1 && str[str.length - 1] === "0")
          node.minFractionDigits = str.length - dot - 1;
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports2.float = float;
    exports2.floatExp = floatExp;
    exports2.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/yaml/dist/schema/core/int.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
      stringify: (node) => intStringify(node, 8, "0o")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports2.int = int;
    exports2.intHex = intHex;
    exports2.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/yaml/dist/schema/core/schema.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports2.schema = schema;
  }
});

// node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/yaml/dist/schema/json/schema.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var map = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str) => str,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str) => str === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str) => parseFloat(str),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
        return str;
      }
    };
    var schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports2.schema = schema;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports2) {
    "use strict";
    var node_buffer = require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str.length);
          for (let i2 = 0; i2 < str.length; ++i2)
            buffer[i2] = str.charCodeAt(i2);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str;
        if (typeof node_buffer.Buffer === "function") {
          str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i2 = 0; i2 < buf.length; ++i2)
            s += String.fromCharCode(buf[i2]);
          str = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
          const n = Math.ceil(str.length / lineWidth);
          const lines = new Array(n);
          for (let i2 = 0, o = 0; i2 < n; ++i2, o += lineWidth) {
            lines[i2] = str.substr(o, lineWidth);
          }
          str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str }, ctx, onComment, onChompKeep);
      }
    };
    exports2.binary = binary;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i2 = 0; i2 < seq.items.length; ++i2) {
          let item = seq.items[i2];
          if (identity.isPair(item))
            continue;
          else if (identity.isMap(item)) {
            if (item.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
            if (item.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
            }
            item = pair;
          }
          seq.items[i2] = identity.isPair(item) ? item : new Pair.Pair(item);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      const { replacer } = ctx;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i2 = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          if (typeof replacer === "function")
            it = replacer.call(iterable, String(i2++), it);
          let key, value;
          if (Array.isArray(it)) {
            if (it.length === 2) {
              key = it[0];
              value = it[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          } else if (it && it instanceof Object) {
            const keys = Object.keys(it);
            if (keys.length === 1) {
              key = keys[0];
              value = it[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports2.createPairs = createPairs;
    exports2.pairs = pairs;
    exports2.resolvePairs = resolvePairs;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx) {
        if (!ctx)
          return super.toJSON(_);
        const map = /* @__PURE__ */ new Map();
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx);
            value = toJS.toJS(pair.value, key, ctx);
          } else {
            key = toJS.toJS(pair, "", ctx);
          }
          if (map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports2.YAMLOMap = YAMLOMap;
    exports2.omap = omap;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx) {
      const boolObj = value ? trueTag : falseTag;
      if (source && boolObj.test.test(source))
        return source;
      return value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports2.falseTag = falseTag;
    exports2.trueTag = trueTag;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str.replace(/_/g, "")),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
        const dot = str.indexOf(".");
        if (dot !== -1) {
          const f = str.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node.minFractionDigits = f.length;
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports2.float = float;
    exports2.floatExp = floatExp;
    exports2.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str, offset, radix, { intAsBigInt }) {
      const sign = str[0];
      if (sign === "-" || sign === "+")
        offset += 1;
      str = str.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str = `0b${str}`;
            break;
          case 8:
            str = `0o${str}`;
            break;
          case 16:
            str = `0x${str}`;
            break;
        }
        const n2 = BigInt(str);
        return sign === "-" ? BigInt(-1) * n2 : n2;
      }
      const n = parseInt(str, radix);
      return sign === "-" ? -1 * n : n;
    }
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value)) {
        const str = value.toString(radix);
        return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
      stringify: (node) => intStringify(node, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
      stringify: (node) => intStringify(node, 8, "0")
    };
    var int = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports2.int = int;
    exports2.intBin = intBin;
    exports2.intHex = intHex;
    exports2.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_, ctx) {
        return super.toJSON(_, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        const { replacer } = ctx;
        const set2 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set2.items.push(Pair.createPair(value, null, ctx));
          }
        return set2;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports2.YAMLSet = YAMLSet;
    exports2.set = set;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str, asBigInt) {
      const sign = str[0];
      const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
      const num = (n) => asBigInt ? BigInt(n) : Number(n);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node;
      let num = (n) => n;
      if (typeof value === "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      if (value < 0) {
        sign = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str) => parseSexagesimal(str, false),
      stringify: stringifySexagesimal
    };
    var timestamp = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str) {
        const match = str.match(timestamp.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day, hour, minute, second] = match.map(Number);
        const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
        let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
        const tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports2.floatTime = floatTime;
    exports2.intTime = intTime;
    exports2.timestamp = timestamp;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var binary = require_binary();
    var bool = require_bool2();
    var float = require_float2();
    var int = require_int2();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set = require_set();
    var timestamp = require_timestamp();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int.intBin,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set.set,
      timestamp.intTime,
      timestamp.floatTime,
      timestamp.timestamp
    ];
    exports2.schema = schema;
  }
});

// node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/yaml/dist/schema/tags.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set = require_set();
    var timestamp = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp.floatTime,
      int: int.int,
      intHex: int.intHex,
      intOct: int.intOct,
      intTime: timestamp.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set.set,
      timestamp: timestamp.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set.set,
      "tag:yaml.org,2002:timestamp": timestamp.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports2.coreKnownTags = coreKnownTags;
    exports2.getTags = getTags;
  }
});

// node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/yaml/dist/schema/Schema.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var map = require_map();
    var seq = require_seq();
    var string = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map.map });
        Object.defineProperty(this, identity.SCALAR, { value: string.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports2.Schema = Schema;
  }
});

// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyDocument.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports2.stringifyDocument = stringifyDocument;
  }
});

// node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/yaml/dist/doc/Document.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt;
        let { version } = opt;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version });
        this.setSchema(version, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path16, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path16, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          const prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node = createNode.createNode(value, tag, ctx);
        if (flow && identity.isCollection(node))
          node.flow = true;
        setAnchors();
        return node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path16) {
        if (Collection.isEmptyPath(path16)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path16) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path16, keepScalar) {
        if (Collection.isEmptyPath(path16))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path16, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path16) {
        if (Collection.isEmptyPath(path16))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path16) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path16, value) {
        if (Collection.isEmptyPath(path16)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path16), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path16, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        if (typeof version === "number")
          version = String(version);
        let opt;
        switch (version) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version;
            else
              this.directives = new directives.Directives({ version });
            opt = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt = null;
            break;
          default: {
            const sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt)
          this.schema = new Schema.Schema(Object.assign(opt, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json: json2, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json2,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports2.Document = Document;
  }
});

// node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/yaml/dist/errors.js"(exports2) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code, message) {
        super();
        this.name = name;
        this.code = code;
        this.message = message;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLParseError", pos, code, message);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLWarning", pos, code, message);
      }
    };
    var prettifyError = (src, lc) => (error) => {
      if (error.pos[0] === -1)
        return;
      error.linePos = error.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error.linePos[0];
      error.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports2.YAMLError = YAMLError;
    exports2.YAMLParseError = YAMLParseError;
    exports2.YAMLWarning = YAMLWarning;
    exports2.prettifyError = prettifyError;
  }
});

// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/yaml/dist/compose/resolve-props.js"(exports2) {
    "use strict";
    function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token of tokens) {
        if (reqSpace) {
          if (token.type !== "space" && token.type !== "newline" && token.type !== "comma")
            onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token.type !== "comment" && token.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) {
              tab = token;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token.source.substring(1) || " ";
            if (!comment)
              comment = cb;
            else
              comment += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment)
                comment += token.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token.source;
            atNewline = true;
            hasNewline = true;
            if (anchor || tag)
              newlineAfterProp = token;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor)
              onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token.source.endsWith(":"))
              onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token;
            start ?? (start = token.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor || tag)
              onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
            if (found)
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
            found = token;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens[tokens.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports2.resolveProps = resolveProps;
  }
});

// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/yaml/dist/compose/util-contains-newline.js"(exports2) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st of key.end)
              if (st.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it of key.items) {
            for (const st of it.start)
              if (st.type === "newline")
                return true;
            if (it.sep) {
              for (const st of it.sep)
                if (st.type === "newline")
                  return true;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports2.containsNewline = containsNewline;
  }
});

// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports2) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports2.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/yaml/dist/compose/util-map-includes.js"(exports2) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      const { uniqueKeys } = ctx.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports2.mapIncludes = mapIncludes;
  }
});

// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-map.js"(exports2) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map.comment)
                map.comment += "\n" + keyProps.comment;
              else
                map.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep, null, valueProps, onError);
          if (ctx.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map.range = [bm.offset, offset, commentEnd ?? offset];
      return map;
    }
    exports2.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-seq.js"(exports2) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node.range[2];
        seq.items.push(node);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports2.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/yaml/dist/compose/resolve-end.js"(exports2) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = false;
        let sep = "";
        for (const token of end) {
          const { source, type } = token;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source.substring(1) || " ";
              if (!comment)
                comment = cb;
              else
                comment += sep + cb;
              sep = "";
              break;
            }
            case "newline":
              if (comment)
                sep += source;
              hasSpace = true;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment, offset };
    }
    exports2.resolveEnd = resolveEnd;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      const isMap = fc.start.source === "{";
      const fcName = isMap ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx.schema);
      coll.flow = true;
      const atRoot = ctx.atRoot;
      if (atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i2 = 0; i2 < fc.items.length; ++i2) {
        const collItem = fc.items[i2];
        const { start, key, sep, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep && !value) {
            if (i2 === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i2 < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i2 === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st of start) {
              switch (st.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap && !sep && !props.found) {
          const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx.atKey = false;
          const valueProps = resolveProps.resolveProps(sep ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap && !props.found && ctx.options.strict) {
              if (sep)
                for (const st of sep) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap) {
            const map = coll;
            if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map.items.push(pair);
          } else {
            const map = new YAMLMap.YAMLMap(ctx.schema);
            map.flow = true;
            map.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap ? "}" : "]";
      const [ce, ...ee] = fc.end;
      let cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce && ce.source.length !== 1)
          ee.unshift(ce);
      }
      if (ee.length > 0) {
        const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports2.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/yaml/dist/compose/compose-collection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token, onError, tagName, tag) {
      const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx, token, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token.type === "block-seq") {
        const { anchor, newlineAfterProp: nl } = props;
        const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message);
        }
      }
      const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx, token, onError, tagName);
      }
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt = ctx.schema.knownTags[tagName];
        if (kt?.collection === expType) {
          ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
          tag = kt;
        } else {
          if (kt) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx, token, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
      const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node.range = coll.range;
      node.tag = tagName;
      if (tag?.format)
        node.format = tag.format;
      return node;
    }
    exports2.composeCollection = composeCollection;
  }
});

// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar, onError) {
      const start = scalar.offset;
      const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar.source ? splitLines(scalar.source) : [];
      let chompStart = lines.length;
      for (let i2 = lines.length - 1; i2 >= 0; --i2) {
        const content = lines[i2][1];
        if (content === "" || content === "\r")
          chompStart = i2;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar.source)
          end2 += scalar.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent;
      let offset = scalar.offset + header.length;
      let contentStart = 0;
      for (let i2 = 0; i2 < chompStart; ++i2) {
        const [indent, content] = lines[i2];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i2;
          if (trimIndent === 0 && !ctx.atRoot) {
            const message = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i2 = lines.length - 1; i2 >= chompStart; --i2) {
        if (lines[i2][0].length > trimIndent)
          chompStart = i2 + 1;
      }
      let value = "";
      let sep = "";
      let prevMoreIndented = false;
      for (let i2 = 0; i2 < contentStart; ++i2)
        value += lines[i2][0].slice(trimIndent) + "\n";
      for (let i2 = contentStart; i2 < chompStart; ++i2) {
        let [indent, content] = lines[i2];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep === " ")
            sep = "\n";
          else if (!prevMoreIndented && sep === "\n")
            sep = "\n\n";
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep === "\n")
            value += "\n";
          else
            sep = "\n";
        } else {
          value += sep + content;
          sep = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i2 = chompStart; i2 < lines.length; ++i2)
            value += "\n" + lines[i2][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source } = props[0];
      const mode = source[0];
      let indent = 0;
      let chomp = "";
      let error = -1;
      for (let i2 = 1; i2 < source.length; ++i2) {
        const ch = source[i2];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n = Number(ch);
          if (!indent && n)
            indent = n;
          else if (error === -1)
            error = offset + i2;
        }
      }
      if (error !== -1)
        onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = false;
      let comment = "";
      let length = source.length;
      for (let i2 = 1; i2 < props.length; ++i2) {
        const token = props[i2];
        switch (token.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message = "Comments must be separated from other tokens by white space characters";
              onError(token, "MISSING_CHAR", message);
            }
            length += token.source.length;
            comment = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message);
            length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message);
            const ts = token.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source) {
      const split = source.split(/\n( *)/);
      const first = split[0];
      const m = first.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
      const lines = [line0];
      for (let i2 = 1; i2 < split.length; i2 += 2)
        lines.push([split[i2], split[i2 + 1]]);
      return lines;
    }
    exports2.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      const { offset, type, source, end } = scalar;
      let _type;
      let value;
      const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return foldLines(source);
    }
    function singleQuotedValue(source, onError) {
      if (source[source.length - 1] !== "'" || source.length === 1)
        onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
      return foldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function foldLines(source) {
      let first, line;
      try {
        first = new RegExp("(.*?)(?<![ 	])[ 	]*\r?\n", "sy");
        line = new RegExp("[ 	]*(.*?)(?:(?<![ 	])[ 	]*)?\r?\n", "sy");
      } catch {
        first = /(.*?)[ \t]*\r?\n/sy;
        line = /[ \t]*(.*?)[ \t]*\r?\n/sy;
      }
      let match = first.exec(source);
      if (!match)
        return source;
      let res = match[1];
      let sep = " ";
      let pos = first.lastIndex;
      line.lastIndex = pos;
      while (match = line.exec(source)) {
        if (match[1] === "") {
          if (sep === "\n")
            res += sep;
          else
            sep = "\n";
        } else {
          res += sep + match[1];
          sep = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match = last.exec(source);
      return res + sep + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i2 = 1; i2 < source.length - 1; ++i2) {
        const ch = source[i2];
        if (ch === "\r" && source[i2 + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source, i2);
          res += fold;
          i2 = offset;
        } else if (ch === "\\") {
          let next = source[++i2];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source[i2 + 1];
            while (next === " " || next === "	")
              next = source[++i2 + 1];
          } else if (next === "\r" && source[i2 + 1] === "\n") {
            next = source[++i2 + 1];
            while (next === " " || next === "	")
              next = source[++i2 + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source, i2 + 1, length, onError);
            i2 += length;
          } else {
            const raw = source.substr(i2 - 1, 2);
            onError(i2 - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i2;
          let next = source[i2 + 1];
          while (next === " " || next === "	")
            next = source[++i2 + 1];
          if (next !== "\n" && !(next === "\r" && source[i2 + 2] === "\n"))
            res += i2 > wsStart ? source.slice(wsStart, i2 + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source[source.length - 1] !== '"' || source.length === 1)
        onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source, offset) {
      let fold = "";
      let ch = source[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      const cc = source.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code);
      } catch {
        const raw = source.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports2.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/yaml/dist/compose/compose-scalar.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token, tagToken, onError) {
      const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
      const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx.options.stringKeys && ctx.atKey) {
        tag = ctx.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
      else if (token.type === "scalar")
        tag = findScalarTagByTest(ctx, value, token, onError);
      else
        tag = ctx.schema[identity.SCALAR];
      let scalar;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
        scalar = new Scalar.Scalar(value);
      }
      scalar.range = range;
      scalar.source = value;
      if (type)
        scalar.type = type;
      if (tagName)
        scalar.tag = tagName;
      if (tag.format)
        scalar.format = tag.format;
      if (comment)
        scalar.comment = comment;
      return scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt = schema.knownTags[tagName];
      if (kt && !kt.collection) {
        schema.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
        return kt;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports2.composeScalar = composeScalar;
  }
});

// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports2) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i2 = pos - 1; i2 >= 0; --i2) {
          let st = before[i2];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          st = before[++i2];
          while (st?.type === "space") {
            offset += st.source.length;
            st = before[++i2];
          }
          break;
        }
      }
      return offset;
    }
    exports2.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/yaml/dist/compose/compose-node.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token, props, onError) {
      const atKey = ctx.atKey;
      const { spaceBefore, comment, anchor, tag } = props;
      let node;
      let isSrcToken = true;
      switch (token.type) {
        case "alias":
          node = composeAlias(ctx, token, onError);
          if (anchor || tag)
            onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx, token, tag, onError);
          if (anchor)
            node.anchor = anchor.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx, token, props, onError);
            if (anchor)
              node.anchor = anchor.source.substring(1);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            onError(token, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          const message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message);
          isSrcToken = false;
        }
      }
      node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
      if (anchor && node.anchor === "")
        onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        if (token.type === "scalar" && token.source === "")
          node.comment = comment;
        else
          node.commentBefore = comment;
      }
      if (ctx.options.keepSourceTokens && isSrcToken)
        node.srcToken = token;
      return node;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
      const token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node = composeScalar.composeScalar(ctx, token, tag, onError);
      if (anchor) {
        node.anchor = anchor.source.substring(1);
        if (node.anchor === "")
          onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        node.comment = comment;
        node.range[2] = end;
      }
      return node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      const alias = new Alias.Alias(source.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re.offset];
      if (re.comment)
        alias.comment = re.comment;
      return alias;
    }
    exports2.composeEmptyNode = composeEmptyNode;
    exports2.composeNode = composeNode;
  }
});

// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/yaml/dist/compose/compose-doc.js"(exports2) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re.comment)
        doc.comment = re.comment;
      doc.range = [offset, contentEnd, re.offset];
      return doc;
    }
    exports2.composeDoc = composeDoc;
  }
});

// node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/yaml/dist/compose/composer.js"(exports2) {
    "use strict";
    var node_process = require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source } = src;
      return [offset, offset + (typeof source === "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i2 = 0; i2 < prelude.length; ++i2) {
        const source = prelude[i2];
        switch (source[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i2 + 1]?.[0] !== "#")
              i2 += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source, code, message, warning) => {
          const pos = getErrorPos(source);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code, message));
          else
            this.errors.push(new errors.YAMLParseError(pos, code, message));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            if (identity.isPair(it))
              it = it.key;
            const cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i2 = 0; i2 < this.errors.length; ++i2)
            doc.errors.push(this.errors[i2]);
          for (let i2 = 0; i2 < this.warnings.length; ++i2)
            doc.warnings.push(this.warnings[i2]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens, forceDoc = false, endOffset = -1) {
        for (const token of tokens)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        if (node_process.env.LOG_STREAM)
          console.dir(token, { depth: null });
        switch (token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message, warning) => {
              const pos = getErrorPos(token);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message, warning);
            });
            this.prelude.push(token.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
            const error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error);
            else
              this.doc.errors.push(error);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports2.Composer = Composer;
  }
});

// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/yaml/dist/parse/cst-scalar.js"(exports2) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = true, onError) {
      if (token) {
        const _onError = (pos, code, message) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code, message);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          const he = source.indexOf("\n");
          const head = source.substring(0, he);
          const body = source.substring(he + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source);
          break;
        case '"':
          setFlowScalarValue(token, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source, "scalar");
      }
    }
    function setBlockScalarValue(token, source) {
      const he = source.indexOf("\n");
      const head = source.substring(0, he);
      const body = source.substring(he + 1) + "\n";
      if (token.type === "block-scalar") {
        const header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token.source = body;
      } else {
        const { offset } = token;
        const indent = "indent" in token ? token.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token))
          if (key !== "type" && key !== "offset")
            delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              props.push(st);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token, source, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type;
          token.source = source;
          break;
        case "block-scalar": {
          const end = token.props.slice(1);
          let oa = source.length;
          if (token.props[0].type === "block-scalar-header")
            oa -= token.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token.props;
          Object.assign(token, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token.offset + source.length;
          const nl = { type: "newline", offset, indent: token.indent, source: "\n" };
          delete token.items;
          Object.assign(token, { type, source, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token ? token.indent : -1;
          const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (const key of Object.keys(token))
            if (key !== "type" && key !== "offset")
              delete token[key];
          Object.assign(token, { type, indent, source, end });
        }
      }
    }
    exports2.createScalarToken = createScalarToken;
    exports2.resolveAsScalar = resolveAsScalar;
    exports2.setScalarValue = setScalarValue;
  }
});

// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/yaml/dist/parse/cst-stringify.js"(exports2) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item of token.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (const item of token.items)
            res += stringifyItem(item);
          for (const st of token.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (const st of token.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep, value }) {
      let res = "";
      for (const st of start)
        res += st.source;
      if (key)
        res += stringifyToken(key);
      if (sep)
        for (const st of sep)
          res += st.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports2.stringify = stringify;
  }
});

// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/yaml/dist/parse/cst-visit.js"(exports2) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path16) => {
      let item = cst;
      for (const [field, index] of path16) {
        const tok = item?.[field];
        if (tok && "items" in tok) {
          item = tok.items[index];
        } else
          return void 0;
      }
      return item;
    };
    visit.parentCollection = (cst, path16) => {
      const parent = visit.itemAtPath(cst, path16.slice(0, -1));
      const field = path16[path16.length - 1][0];
      const coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path16, item, visitor) {
      let ctrl = visitor(item, path16);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field of ["key", "value"]) {
        const token = item[field];
        if (token && "items" in token) {
          for (let i2 = 0; i2 < token.items.length; ++i2) {
            const ci = _visit(Object.freeze(path16.concat([[field, i2]])), token.items[i2], visitor);
            if (typeof ci === "number")
              i2 = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token.items.splice(i2, 1);
              i2 -= 1;
            }
          }
          if (typeof ctrl === "function" && field === "key")
            ctrl = ctrl(item, path16);
        }
      }
      return typeof ctrl === "function" ? ctrl(item, path16) : ctrl;
    }
    exports2.visit = visit;
  }
});

// node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/yaml/dist/parse/cst.js"(exports2) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token) => !!token && "items" in token;
    var isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports2.createScalarToken = cstScalar.createScalarToken;
    exports2.resolveAsScalar = cstScalar.resolveAsScalar;
    exports2.setScalarValue = cstScalar.setScalarValue;
    exports2.stringify = cstStringify.stringify;
    exports2.visit = cstVisit.visit;
    exports2.BOM = BOM;
    exports2.DOCUMENT = DOCUMENT;
    exports2.FLOW_END = FLOW_END;
    exports2.SCALAR = SCALAR;
    exports2.isCollection = isCollection;
    exports2.isScalar = isScalar;
    exports2.prettyToken = prettyToken;
    exports2.tokenType = tokenType;
  }
});

// node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/yaml/dist/parse/lexer.js"(exports2) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = false) {
        if (source) {
          if (typeof source !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i2 = this.pos;
        let ch = this.buffer[i2];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i2];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i2 + 1] === "\n";
        return false;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n += yield* this.parseBlockScalarHeader();
            n += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n = 0;
        while (line[n] === ",") {
          n += yield* this.pushCount(1);
          n += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n += yield* this.pushIndicators();
        switch (line[n]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote2 = this.charAt(0);
        let end = this.buffer.indexOf(quote2, this.pos + 1);
        if (quote2 === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n = 0;
            while (this.buffer[end - 1 - n] === "\\")
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i2 = this.pos;
        while (true) {
          const ch = this.buffer[++i2];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i3 = this.pos; ch = this.buffer[i3]; ++i3) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i3;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i3 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i2 = nl + 1;
        ch = this.buffer[i2];
        while (ch === " ")
          ch = this.buffer[++i2];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i2];
          nl = i2 - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i3 = nl - 1;
            let ch2 = this.buffer[i3];
            if (ch2 === "\r")
              ch2 = this.buffer[--i3];
            const lastChar = i3;
            while (ch2 === " ")
              ch2 = this.buffer[--i3];
            if (ch2 === "\n" && i3 >= this.pos && i3 + 1 + indent > lastChar)
              nl = i3;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i2 = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i2]) {
          if (ch === ":") {
            const next = this.buffer[i2 + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i2;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i2 + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i2 += 1;
                ch = "\n";
                next = this.buffer[i2 + 1];
              } else
                end = i2;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i2 + 1);
              if (cs === -1)
                break;
              i2 = Math.max(i2, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i2;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n) {
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos += n;
          return n;
        }
        return 0;
      }
      *pushToIndex(i2, allowEmpty) {
        const s = this.buffer.slice(this.pos, i2);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag();
              n += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar);
              n += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n += yield* this.pushCount(1);
                n += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i2 = this.pos + 2;
          let ch = this.buffer[i2];
          while (!isEmpty(ch) && ch !== ">")
            ch = this.buffer[++i2];
          return yield* this.pushToIndex(ch === ">" ? i2 + 1 : i2, false);
        } else {
          let i2 = this.pos + 1;
          let ch = this.buffer[i2];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i2];
            else if (ch === "%" && hexDigits.has(this.buffer[i2 + 1]) && hexDigits.has(this.buffer[i2 + 2])) {
              ch = this.buffer[i2 += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i2, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i2 = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i2];
        } while (ch === " " || allowTabs && ch === "	");
        const n = i2 - this.pos;
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos = i2;
        }
        return n;
      }
      *pushUntil(test) {
        let i2 = this.pos;
        let ch = this.buffer[i2];
        while (!test(ch))
          ch = this.buffer[++i2];
        return yield* this.pushToIndex(i2, false);
      }
    };
    exports2.Lexer = Lexer;
  }
});

// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/yaml/dist/parse/line-counter.js"(exports2) {
    "use strict";
    var LineCounter = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports2.LineCounter = LineCounter;
  }
});

// node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/yaml/dist/parse/parser.js"(exports2) {
    "use strict";
    var node_process = require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list, type) {
      for (let i2 = 0; i2 < list.length; ++i2)
        if (list[i2].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list) {
      for (let i2 = 0; i2 < list.length; ++i2) {
        switch (list[i2].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i2;
        }
      }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i2 = prev.length;
      loop: while (--i2 >= 0) {
        switch (prev[i2].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i2]?.type === "space") {
      }
      return prev.splice(i2, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i2 = 0; i2 < source.length; ++i2)
          target.push(source[i2]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it of fc.items) {
          if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
            if (it.key)
              it.value = it.key;
            delete it.key;
            if (isFlowToken(it.value)) {
              if (it.value.end)
                arrayPushArray(it.value.end, it.sep);
              else
                it.value.end = it.sep;
            } else
              arrayPushArray(it.start, it.sep);
            delete it.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        this.source = source;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source.length;
          return;
        }
        const type = cst.tokenType(source);
        if (!type) {
          const message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source });
          this.offset += source.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source.length);
              break;
            case "space":
              if (this.atNewLine && source[0] === " ")
                this.indent += source.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st;
      }
      *step() {
        const top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error) {
        const token = error ?? this.stack.pop();
        if (!token) {
          const message = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message };
        } else if (this.stack.length === 0) {
          yield token;
        } else {
          const top = this.peek(1);
          if (token.type === "block-scalar") {
            token.indent = "indent" in top ? top.indent : 0;
          } else if (token.type === "flow-collection" && top.type === "document") {
            token.indent = 0;
          }
          if (token.type === "flow-collection")
            fixFlowSeqItems(token);
          switch (top.type) {
            case "document":
              top.value = token;
              break;
            case "block-scalar":
              top.props.push(token);
              break;
            case "block-map": {
              const it = top.items[top.items.length - 1];
              if (it.value) {
                top.items.push({ start: [], key: token, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it.sep) {
                it.value = token;
              } else {
                Object.assign(it, { key: token, sep: [] });
                this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it = top.items[top.items.length - 1];
              if (it.value)
                top.items.push({ start: [], value: token });
              else
                it.value = token;
              break;
            }
            case "flow-collection": {
              const it = top.items[top.items.length - 1];
              if (!it || it.value)
                top.items.push({ start: [], key: token, sep: [] });
              else if (it.sep)
                it.value = token;
              else
                Object.assign(it, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            const last = token.items[token.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
              if (top.type === "document")
                top.end = last.start;
              else
                top.items.push({ start: last.start });
              token.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep;
          if (scalar.end) {
            sep = scalar.end;
            sep.push(this.sourceToken);
            delete scalar.end;
          } else
            sep = [this.sourceToken];
          const map = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map) {
        const it = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              it.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it.value) {
              map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it.start, map.indent)) {
                const prev = map.items[map.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  map.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map.indent;
          const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it.sep && !it.value) {
            const nl = [];
            for (let i2 = 0; i2 < it.sep.length; ++i2) {
              const st = it.sep[i2];
              switch (st.type) {
                case "newline":
                  nl.push(i2);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st.indent > map.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start });
                this.onKeyLine = true;
              } else if (it.sep) {
                it.sep.push(this.sourceToken);
              } else {
                it.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it.sep && !it.explicitKey) {
                it.start.push(this.sourceToken);
                it.explicitKey = true;
              } else if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it.explicitKey) {
                if (!it.sep) {
                  if (includesToken(it.start, "newline")) {
                    Object.assign(it, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it.value) {
                  map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it.start);
                  const key = it.key;
                  const sep = it.sep;
                  sep.push(this.sourceToken);
                  delete it.key;
                  delete it.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep }]
                  });
                } else if (start.length > 0) {
                  it.sep = it.sep.concat(start, this.sourceToken);
                } else {
                  it.sep.push(this.sourceToken);
                }
              } else {
                if (!it.sep) {
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                } else if (it.value || atNextItem) {
                  map.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs19 = this.flowScalar(this.type);
              if (atNextItem || it.value) {
                map.items.push({ start, key: fs19, sep: [] });
                this.onKeyLine = true;
              } else if (it.sep) {
                this.stack.push(fs19);
              } else {
                Object.assign(it, { key: fs19, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it.value || includesToken(it.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do {
            yield* this.pop();
            top = this.peek(1);
          } while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it || it.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it || it.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it || it.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs19 = this.flowScalar(this.type);
              if (!it || it.value)
                fc.items.push({ start: [], key: fs19, sep: [] });
              else if (it.sep)
                this.stack.push(fs19);
              else
                Object.assign(it, { key: fs19, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep = fc.end.splice(1, fc.end.length);
            sep.push(this.sourceToken);
            const map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token.end)
              token.end.push(this.sourceToken);
            else
              token.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports2.Parser = Parser;
  }
});

// node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/yaml/dist/public-api.js"(exports2) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      }
      return doc;
    }
    function parse(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports2.parse = parse;
    exports2.parseAllDocuments = parseAllDocuments;
    exports2.parseDocument = parseDocument;
    exports2.stringify = stringify;
  }
});

// node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/yaml/dist/index.js"(exports2) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit = require_visit();
    exports2.Composer = composer.Composer;
    exports2.Document = Document.Document;
    exports2.Schema = Schema.Schema;
    exports2.YAMLError = errors.YAMLError;
    exports2.YAMLParseError = errors.YAMLParseError;
    exports2.YAMLWarning = errors.YAMLWarning;
    exports2.Alias = Alias.Alias;
    exports2.isAlias = identity.isAlias;
    exports2.isCollection = identity.isCollection;
    exports2.isDocument = identity.isDocument;
    exports2.isMap = identity.isMap;
    exports2.isNode = identity.isNode;
    exports2.isPair = identity.isPair;
    exports2.isScalar = identity.isScalar;
    exports2.isSeq = identity.isSeq;
    exports2.Pair = Pair.Pair;
    exports2.Scalar = Scalar.Scalar;
    exports2.YAMLMap = YAMLMap.YAMLMap;
    exports2.YAMLSeq = YAMLSeq.YAMLSeq;
    exports2.CST = cst;
    exports2.Lexer = lexer.Lexer;
    exports2.LineCounter = lineCounter.LineCounter;
    exports2.Parser = parser.Parser;
    exports2.parse = publicApi.parse;
    exports2.parseAllDocuments = publicApi.parseAllDocuments;
    exports2.parseDocument = publicApi.parseDocument;
    exports2.stringify = publicApi.stringify;
    exports2.visit = visit.visit;
    exports2.visitAsync = visit.visitAsync;
  }
});

// src/maintenance/runner.ts
var import_node_path16 = __toESM(require("node:path"), 1);

// src/maintenance/admission.ts
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_child_process = require("node:child_process");
function admitWriter(root2) {
  return tryExclusive(root2, import_node_fs.default.constants.O_DIRECTORY);
}
function admitNativeJob(receipt) {
  return tryExclusive(receipt, 0);
}
function tryExclusive(file, flags) {
  const fd2 = import_node_fs.default.openSync(file, import_node_fs.default.constants.O_RDONLY | flags | import_node_fs.default.constants.O_NOFOLLOW);
  const script = "import fcntl, sys\ntry: fcntl.flock(3, fcntl.LOCK_EX | fcntl.LOCK_NB)\nexcept BlockingIOError: sys.exit(75)";
  const lock = (0, import_node_child_process.spawnSync)("python3", ["-I", "-B", "-c", script], {
    stdio: ["ignore", "ignore", "pipe", fd2],
    timeout: 5e3
  });
  if (lock.status === 0) return fd2;
  import_node_fs.default.closeSync(fd2);
  if (lock.status !== 75) throw new Error("session admission unavailable; check POSIX flock and Python 3");
  return void 0;
}
function nativeIdle() {
  const result = (0, import_node_child_process.spawnSync)("/bin/ps", ["-axww", "-o", "pid=,comm=,args="], {
    encoding: "utf8",
    timeout: 5e3,
    maxBuffer: 16 * 1024 * 1024
  });
  if (result.status !== 0 || result.stderr || !result.stdout.trim()) return false;
  let self = false;
  for (const line of result.stdout.trim().split("\n")) {
    const row = /^\s*(\d+)\s+(.+)$/.exec(line);
    if (!row) return false;
    if (Number(row[1]) === process.pid) {
      self = true;
      continue;
    }
    if (/(?:^|[\s/])knowledge-loom\.mjs(?:\s|$)|maintenance\.cjs\s+(?:session|route|hook)(?:\s|$)/.test(row[2])) return false;
  }
  return self;
}

// src/maintenance/runner.ts
var import_promises2 = require("node:timers/promises");
var import_node_fs18 = __toESM(require("node:fs"), 1);
var import_node_os8 = __toESM(require("node:os"), 1);

// src/maintenance/owner.ts
var import_node_fs2 = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_node_crypto = require("node:crypto");
var import_node_child_process2 = require("node:child_process");
var RUNNER = "managed/maintenance.cjs";
var INTERFACE = "managed/interface.json";
var ABI = "loom/1";
var launcher = `"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const command = process.argv[2];
const client = process.argv[3] === "--read-only" ? 5 : 4;
const readOnly = client === 5 || process.env.KNOWLEDGE_LOOM_READ_ONLY === "1";
const { spawnSync } = require("node:child_process");
let fd;
if (command === "session" || command === "route" || command === "hook" || command === "runtime-status" || command === "status") {
  fd = fs.openSync(root, "r");
  const lock = spawnSync("python3", ["-I", "-B", "-c", "import fcntl;fcntl.flock(3,fcntl.LOCK_SH|fcntl.LOCK_NB)"], {stdio:["ignore","ignore","ignore",fd],timeout:5000});
  if (lock.status !== 0) throw new Error("Installation busy or flock unavailable. Retry after maintenance.");
  if (command === "session") {
    if (process.argv[client - 1] !== "--" || !process.argv[client]) throw new Error("session [--read-only] -- CLIENT [ARGS...]");
  }
}
const state = JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8"));
const bundle = fs.realpathSync(path.join(root, "current"));
const active = state.pending?.bundle === bundle ? state.pending : state;
const file = path.join(bundle, "managed/maintenance.cjs");
const resume = state.pending && state.nativePending && command === "hook" && !readOnly &&
  !process.argv.includes("--operation") && state.nativePending === state.bindingsHash;
if (path.dirname(bundle) !== path.join(root, "bundles") || fs.realpathSync(file) !== file ||
    !fs.lstatSync(file).isFile() || (fs.lstatSync(file).mode & 0o022) ||
    (state.pending && !resume && command !== "use" && command !== "setup") || state.adopting || fs.existsSync(path.join(root, "configuring")) || active.bundle !== bundle ||
    require("node:crypto").createHash("sha256").update(fs.readFileSync(file)).digest("hex") !== active.runnerHash)
  throw new Error("Installation incomplete or changed. Resume setup from a verified release.");
if (resume) {
  const input = fs.readFileSync(0, "utf8");
  const event = JSON.parse(input);
  const home = path.resolve(root, "../../..");
  const args = process.argv.slice(3);
  const runtime = args[args.indexOf("--runtime") + 1];
  const registration = JSON.parse(fs.readFileSync(path.join(root,"runtimes.json"),"utf8"));
  if (event.hook_event_name !== "SessionStart" || !registration.native || !registration.clients.includes(runtime) ||
      (args.includes("--home") && args[args.indexOf("--home")+1] !== home))
    throw new Error("Pending installation requires authorized startup");
  fs.closeSync(fd);
  const recovered = spawnSync(process.execPath, [file,"use","--home",home,"--resume-start",state.nativePending],
    {cwd:event.cwd || process.cwd(),encoding:"utf8",timeout:8000});
  if (recovered.status !== 0) throw new Error("Startup recovery deferred: " + recovered.stderr);
  const retry = spawnSync(process.execPath, [__filename, ...process.argv.slice(2)], {input,encoding:"utf8",timeout:8000});
  if (retry.status !== 0) throw new Error("Retry startup: " + retry.stderr);
  process.stdout.write(retry.stdout);
} else if (command === "session") {
  const home = path.resolve(root, "../../..");
  if (fs.realpathSync(require("node:os").homedir()) !== home) throw new Error("Session HOME differs from installation");
  const check = spawnSync(process.execPath, [file, "runtime-status", "--home", home], {encoding:"utf8",timeout:10000});
  if (check.status || !check.stdout || JSON.parse(check.stdout).status !== "configured") throw new Error("Session paused. Check runtime-status and resume setup.");
  const result = spawnSync(process.argv[client], process.argv.slice(client + 1), {stdio:["inherit","inherit","inherit",fd],env:readOnly ? {...process.env,KNOWLEDGE_LOOM_READ_ONLY:"1"} : process.env});
  fs.closeSync(fd);
  process.exitCode = result.status ?? 1;
  if (result.status === 0 && !readOnly && state.supervised && state.bindingsHash && JSON.parse(check.stdout).automaticMaintenance === true) {
    try {
      if (require("node:crypto").createHash("sha256").update(fs.readFileSync(file)).digest("hex") !== active.runnerHash) throw new Error("runner changed");
      const job = spawnSync(process.execPath, [file, "use", "--home", home, "--after-session", state.bindingsHash], {encoding:"utf8"});
      if (job.status !== 0) console.error("Maintenance deferred:", job.stderr || job.stdout || job.error);
    } catch (error) { console.error("Maintenance deferred:", error.message); }
  }
} else require(file);
`;
function digest(file) {
  const info = import_node_fs2.default.lstatSync(file);
  if (!info.isFile() || info.nlink !== 1 || info.mode & 18 || info.uid !== process.getuid?.()) throw new Error(`expected regular file: ${file}`);
  return (0, import_node_crypto.createHash)("sha256").update(import_node_fs2.default.readFileSync(file)).digest("hex");
}
function probe(bundle, home) {
  const file = import_node_path.default.join(bundle, RUNNER);
  const hash = digest(file);
  if (digest(import_node_path.default.join(bundle, INTERFACE)) !== "8f196329cb5b2da6c9634b1321499baa92edec34ad234fe49da1d551e7b0a857") throw new Error("incompatible managed interface; explicit migration required");
  const result = (0, import_node_child_process2.spawnSync)(process.execPath, [file, "--probe", ...home ? [home] : []], { encoding: "utf8", timeout: 1e4 });
  if (result.status !== 0 || result.stdout.trim() !== ABI) throw new Error("incompatible managed protocol or routing: " + result.stderr);
  return hash;
}

// src/maintenance/github.ts
var import_node_child_process3 = require("node:child_process");
var import_node_crypto2 = require("node:crypto");
var import_node_fs3 = __toESM(require("node:fs"), 1);
var import_node_os = require("node:os");
var import_node_path2 = require("node:path");
function githubGrant(root2) {
  const stat = import_node_fs3.default.statSync(root2, { bigint: true });
  return (0, import_node_crypto2.createHash)("sha256").update(JSON.stringify(["github-curl-v1", root2, String(stat.dev), String(stat.ino), String(stat.birthtimeNs)])).digest("hex");
}
function trusted(file, directory, system = false) {
  const info = import_node_fs3.default.lstatSync(file);
  return (info.uid === 0 || !system && info.uid === process.getuid?.()) && !(info.mode & 18) && (directory ? info.isDirectory() : info.isFile() && !!(info.mode & 73));
}
function client() {
  for (const prefix of ["/usr", "/opt/homebrew", "/usr/local"]) {
    const file = (0, import_node_path2.join)(prefix, "bin/gh");
    if (!import_node_fs3.default.lstatSync(file, { throwIfNoEntry: false })) continue;
    const binary = import_node_fs3.default.realpathSync(file);
    if (binary !== file && !binary.startsWith(prefix + "/Cellar/gh/")) throw new Error("unsafe GitHub CLI location");
    for (let current = binary; current !== "/"; current = (0, import_node_path2.dirname)(current)) {
      if (!trusted(current, current !== binary)) throw new Error("unsafe GitHub CLI permissions");
    }
    return binary;
  }
}
function loginConfig(home) {
  if (home !== (0, import_node_os.userInfo)().homedir) throw new Error("GitHub authorization requires the OS account home");
  const config = (0, import_node_path2.join)(home, ".config/gh");
  for (const dir of [home, (0, import_node_path2.dirname)(config), config]) {
    if (!import_node_fs3.default.lstatSync(dir, { throwIfNoEntry: false })) return;
    if (!trusted(dir, true)) throw new Error("unsafe GitHub CLI configuration");
  }
  for (const name of ["config.yml", "hosts.yml"]) {
    const info = import_node_fs3.default.lstatSync((0, import_node_path2.join)(config, name), { throwIfNoEntry: false });
    if (!info && name === "config.yml") continue;
    if (!info) return;
    if (!info.isFile() || info.nlink !== 1 || info.uid !== process.getuid?.() || info.mode & 63) throw new Error("unsafe GitHub CLI configuration");
  }
  return config;
}
var transport = String.raw`
import array, fcntl, os, resource, signal, subprocess as sp, sys, termios
resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
gh, account, endpoint = sys.argv[1:]
curl = "/usr/bin/curl"
null = sp.DEVNULL
def deadline(*args):
    raise TimeoutError()
signal.signal(signal.SIGALRM, deadline)
signal.alarm(40)
def check():
    current = sp.check_output([gh, "config", "get", "user", "--host", "github.com"], stdin=null, stderr=null, timeout=4)
    if current.strip() != account.encode():
        sys.exit(2)
check()
read, write = os.pipe()
try:
    sp.run([gh, "auth", "token", "--hostname", "github.com", "--user", account],
           stdin=null, stdout=write, stderr=null, check=True, timeout=5)
finally:
    os.close(write)
size = array.array("i", [0])
fcntl.ioctl(read, termios.FIONREAD, size)
if not 2 <= size[0] <= 4096:
    sys.exit(3)
check()
cmd = [curl, "-q", "--silent", "--fail", "--proto", "=https", "--globoff", "--proxy", "",
       "--request", "GET", "--max-redirs", "0", "--max-time", "25", "--max-filesize", "33554432",
       "--variable", "key@-", "--expand-header", "Authorization: Bearer {{key:trim:url}}",
       "--include", "--url", "https://api.github.com/repositories/1313505044/" + endpoint]
with sp.Popen(cmd, stdin=read, stdout=sp.PIPE, stderr=null, bufsize=0, env={"PATH": "/usr/bin:/bin"}) as child:
    os.close(read)
    try:
        if child.stdout.readline(128).split()[1:2] != [b"200"]:
            sys.exit(4)
        budget = 65536
        while budget:
            line = child.stdout.readline(budget)
            if not line:
                sys.exit(4)
            if line in (b"\r\n", b"\n"):
                break
            budget -= len(line)
        else:
            sys.exit(4)
        remaining = 33554432
        while True:
            block = child.stdout.read(65536)
            if not block:
                break
            remaining -= len(block)
            if remaining < 0:
                sys.exit(4)
            sys.stdout.buffer.write(block)
        if child.wait(timeout=2):
            sys.exit(4)
    finally:
        if child.poll() is None:
            child.kill()
check()
`;
function githubReader(home) {
  const gh = client();
  if (!gh) return;
  const config = loginConfig(home);
  if (!config) return;
  const python = import_node_fs3.default.realpathSync("/usr/bin/python3"), curl = "/usr/bin/curl";
  const options = {
    cwd: "/",
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    killSignal: "SIGKILL",
    timeout: 5e3,
    maxBuffer: 4096,
    env: {
      HOME: home,
      PATH: "/usr/bin:/bin",
      GH_CONFIG_DIR: config,
      GH_PROMPT_DISABLED: "1",
      GH_NO_UPDATE_NOTIFIER: "1",
      GH_NO_EXTENSION_UPDATE_NOTIFIER: "1",
      GH_PAGER: "cat"
    }
  };
  if (!["darwin", "linux"].includes(process.platform) || (0, import_node_path2.dirname)(python) !== "/usr/bin" || !trusted("/usr/bin", true, true) || !trusted(python, false, true) || !trusted(curl, false, true) || (0, import_node_child_process3.spawnSync)(curl, ["-q", "--variable", "probe=test", "--expand-header", "X-Test: {{probe:trim:url}}", "--version"], options).status !== 0) {
    throw new Error("GitHub checks require supported system curl and Python");
  }
  const login = (0, import_node_child_process3.spawnSync)(gh, ["config", "get", "user", "--host", "github.com"], options);
  const account = login.stdout?.trim();
  if (login.status !== 0 || !account || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/.test(account)) throw new Error("cannot confirm GitHub login; check gh or revoke GitHub access in setup");
  return (endpoint) => {
    if (!/^(?:releases\?per_page=100&page=(?:[1-9]|10)|git\/ref\/tags\/v[0-9]+\.[0-9]+\.[0-9]+|git\/(?:tags|commits)\/[a-f0-9]{40}|git\/trees\/[a-f0-9]{40}\?recursive=1)$/.test(endpoint)) throw new Error("unsafe GitHub endpoint");
    if (loginConfig(home) !== config || client() !== gh) throw new Error("GitHub configuration changed");
    const result = (0, import_node_child_process3.spawnSync)(
      python,
      ["-I", "-B", "-c", transport, gh, account, endpoint],
      { ...options, timeout: 45e3, maxBuffer: 32 * 1024 * 1024 }
    );
    if (result.error || result.status !== 0) throw new Error("GitHub request failed; check active login, system tools and rate limits before retrying");
    try {
      return JSON.parse(result.stdout);
    } catch {
      throw new Error("invalid GitHub response");
    }
  };
}

// src/maintenance/runtime.ts
var import_node_util = require("node:util");

// src/maintenance/bindings.ts
var import_node_fs8 = __toESM(require("node:fs"), 1);
var import_node_path7 = __toESM(require("node:path"), 1);
var import_node_child_process6 = require("node:child_process");
var import_node_crypto6 = require("node:crypto");

// src/maintenance/configuration.ts
var import_node_fs7 = __toESM(require("node:fs"), 1);
var import_node_path6 = __toESM(require("node:path"), 1);
var import_node_crypto5 = require("node:crypto");

// src/knowledge-loom/registry.ts
var import_node_crypto3 = __toESM(require("node:crypto"), 1);
var import_node_fs6 = __toESM(require("node:fs"), 1);
var import_node_os3 = __toESM(require("node:os"), 1);
var import_node_path5 = __toESM(require("node:path"), 1);
var import_yaml2 = __toESM(require_dist(), 1);

// src/knowledge-loom/contract.ts
var import_node_fs5 = __toESM(require("node:fs"), 1);
var import_node_path4 = __toESM(require("node:path"), 1);
var import_yaml = __toESM(require_dist(), 1);

// src/knowledge-loom/errors.ts
var ContractError = class extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ContractError";
  }
};
var ResolutionError = class extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ResolutionError";
  }
};
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

// src/knowledge-loom/pathing.ts
var import_node_fs4 = __toESM(require("node:fs"), 1);
var import_node_os2 = __toESM(require("node:os"), 1);
var import_node_path3 = __toESM(require("node:path"), 1);
function expandHome(value) {
  if (value === "~") return import_node_os2.default.homedir();
  if (value.startsWith("~/")) return import_node_path3.default.join(import_node_os2.default.homedir(), value.slice(2));
  return value;
}
function isVaultRelativePath(value) {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0") || value.includes("\\")) {
    return false;
  }
  if (import_node_path3.default.posix.isAbsolute(value) || /^[A-Za-z]:/.test(value)) return false;
  return !value.split("/").includes("..");
}
function canonicalPath(value) {
  const absolute = import_node_path3.default.resolve(expandHome(String(value)));
  let existing = absolute;
  const missing = [];
  while (!import_node_fs4.default.existsSync(existing)) {
    const parent = import_node_path3.default.dirname(existing);
    if (parent === existing) return absolute;
    missing.unshift(import_node_path3.default.basename(existing));
    existing = parent;
  }
  return import_node_path3.default.join(import_node_fs4.default.realpathSync(existing), ...missing);
}
function isWithin(root2, candidate) {
  const relative = import_node_path3.default.relative(canonicalPath(root2), canonicalPath(candidate));
  return relative === "" || !relative.startsWith(`..${import_node_path3.default.sep}`) && relative !== ".." && !import_node_path3.default.isAbsolute(relative);
}
function resolveVaultPath(root2, value) {
  if (!isVaultRelativePath(value)) return null;
  try {
    const resolvedRoot = canonicalPath(root2);
    const resolved = canonicalPath(import_node_path3.default.join(resolvedRoot, ...value.split("/")));
    return isWithin(resolvedRoot, resolved) ? resolved : null;
  } catch {
    return null;
  }
}
function resolveVaultPatternPrefix(root2, value) {
  if (!isVaultRelativePath(value)) return null;
  const parts = [];
  for (const part of value.split("/")) {
    if (/[*?[\]]/.test(part)) break;
    parts.push(part);
  }
  return resolveVaultPath(root2, parts.length ? parts.join("/") : ".");
}
function toPosixRelative(root2, candidate) {
  return import_node_path3.default.relative(root2, candidate).split(import_node_path3.default.sep).join("/");
}

// src/knowledge-loom/types.ts
var WRITE_POLICIES = ["explicit-only", "proactive-durable-capture"];
var CURRENT_STATE_POLICIES = ["explicit-only", "maintain-after-material-change"];
var HISTORY_TYPES = ["git", "none"];
function isWritePolicy(value) {
  return typeof value === "string" && WRITE_POLICIES.some((policy) => policy === value);
}
function isCurrentStatePolicy(value) {
  return typeof value === "string" && CURRENT_STATE_POLICIES.some((policy) => policy === value);
}
function isHistoryType(value) {
  return typeof value === "string" && HISTORY_TYPES.some((type) => type === value);
}

// src/knowledge-loom/contract.ts
var CONTRACT_NAME = "KNOWLEDGE_VAULT.md";
var KEBAB_CASE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function isUnknownRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function finding(severity, code, message, findingPath = null) {
  return { severity, code, message, path: findingPath };
}
function splitFrontmatter(text, { source = "<text>" } = {}) {
  const lines = text.match(/.*(?:\r?\n|$)/g)?.filter((line) => line.length) ?? [];
  if (!lines.length || lines[0].trim() !== "---") {
    throw new ContractError(`${source}: missing opening YAML frontmatter delimiter`);
  }
  const end = lines.findIndex((line, index) => index > 0 && line.trim() === "---");
  if (end < 0) throw new ContractError(`${source}: missing closing YAML frontmatter delimiter`);
  const raw = lines.slice(1, end).join("");
  let data;
  try {
    data = import_yaml.default.parse(raw) ?? {};
  } catch (error) {
    throw new ContractError(`${source}: invalid YAML frontmatter: ${errorMessage(error)}`, { cause: error });
  }
  if (!isUnknownRecord(data)) {
    throw new ContractError(`${source}: frontmatter must be a mapping`);
  }
  return [data, lines.slice(end + 1).join("")];
}
function fileIdentity(file) {
  const stat = import_node_fs5.default.statSync(file, { bigint: true, throwIfNoEntry: false });
  if (!stat) return void 0;
  if (typeof stat.dev !== "bigint" || typeof stat.ino !== "bigint" || stat.dev <= 0n || stat.ino <= 0n) {
    throw new ContractError("cannot distinguish focus view from instruction root without reliable file identity");
  }
  return `${stat.dev}:${stat.ino}`;
}
function loadVault(root2) {
  const rootPath = canonicalPath(root2);
  const contractPath = import_node_path4.default.join(rootPath, CONTRACT_NAME);
  if (!import_node_fs5.default.statSync(contractPath, { throwIfNoEntry: false })?.isFile()) {
    throw new ContractError(`${contractPath}: contract not found`);
  }
  if (!isWithin(rootPath, contractPath)) {
    throw new ContractError(`${contractPath}: contract resolves outside the vault root`);
  }
  const [contract, body] = splitFrontmatter(import_node_fs5.default.readFileSync(contractPath, "utf8"), { source: contractPath });
  if (Array.isArray(contract.instruction_roots) && contract.instruction_roots.length && isUnknownRecord(contract.focus_views)) {
    const roots = new Set(contract.instruction_roots.map((file) => resolveVaultPath(rootPath, file)));
    const views = Object.values(contract.focus_views).map((view) => isUnknownRecord(view) && resolveVaultPath(rootPath, view.path));
    const identities = /* @__PURE__ */ new Set();
    if (views.length) {
      for (const file of roots) {
        const identity = file && fileIdentity(file);
        if (identity) identities.add(identity);
      }
    }
    for (const file of views) {
      if (!file) continue;
      const identity = identities.size ? fileIdentity(file) : void 0;
      if (roots.has(file) || identity && identities.has(identity)) {
        throw new ContractError("a focus view cannot also be an instruction root");
      }
    }
  }
  return { root: rootPath, contractPath, contract, body };
}
function loadNoteFrontmatter(notePath) {
  try {
    return splitFrontmatter(import_node_fs5.default.readFileSync(notePath, "utf8"), { source: notePath })[0];
  } catch (error) {
    if (error instanceof ContractError) return {};
    throw error;
  }
}
function mapping(contract, key, findings) {
  const value = contract[key];
  if (!isUnknownRecord(value)) {
    findings.push(finding("error", `contract.${key}`, `\`${key}\` must be a mapping`));
    return {};
  }
  return value;
}
function validatePathValue(value, description, findings) {
  if (!isVaultRelativePath(value)) {
    findings.push(finding("error", "contract.path-boundary", `${description} must stay within the vault root`, typeof value === "string" ? value : null));
  }
}
function validatePathValues(values, { field, findings, requireNonempty = false }) {
  if (!Array.isArray(values) || requireNonempty && values.length === 0 || values.some((item) => typeof item !== "string")) {
    const qualifier = requireNonempty ? "non-empty " : "";
    findings.push(finding("error", `contract.${field}`, `\`${field}\` must be a ${qualifier}string list`));
    return [];
  }
  for (const value of values) validatePathValue(value, `\`${field}\` path`, findings);
  return values;
}
function validateContractData(contract) {
  const findings = [];
  if (!isUnknownRecord(contract)) {
    return [finding("error", "contract.mapping", "contract frontmatter must be a mapping")];
  }
  if (contract.schema_version !== 1) findings.push(finding("error", "contract.schema-version", "`schema_version` must equal 1"));
  const vaultId = contract.vault_id;
  if (typeof vaultId !== "string" || !KEBAB_CASE_ID_RE.test(vaultId)) {
    findings.push(finding("error", "contract.vault-id", "`vault_id` must be stable kebab-case"));
  }
  if (typeof contract.title !== "string" || !contract.title.trim()) {
    findings.push(finding("error", "contract.title", "`title` must be a non-empty string"));
  }
  const storage = mapping(contract, "storage", findings);
  if (Object.keys(storage).length && storage.type !== "local-markdown") {
    findings.push(finding("error", "contract.storage", "`storage.type` must be `local-markdown`"));
  }
  const subjects = mapping(contract, "subjects", findings);
  const mode = subjects.mode;
  let values = Array.isArray(subjects.values) ? subjects.values.filter((item) => typeof item === "string") : [];
  if (mode !== "single" && mode !== "multiple") {
    findings.push(finding("error", "contract.subject-mode", "`subjects.mode` must be `single` or `multiple`"));
  }
  if (!Array.isArray(subjects.values) || !subjects.values.length || subjects.values.some((item) => typeof item !== "string")) {
    findings.push(finding("error", "contract.subject-values", "`subjects.values` must be a non-empty string list"));
    values = [];
  } else if (new Set(values).size !== values.length) {
    findings.push(finding("error", "contract.subject-values", "`subjects.values` must be unique"));
  }
  if (mode === "single") {
    if (values.length !== 1) findings.push(finding("error", "contract.single-subject", "single-subject vaults require exactly one value"));
    if (values.length && subjects.default !== values[0]) {
      findings.push(finding("error", "contract.subject-default", "single-subject default must equal its only value"));
    }
  }
  const write = mapping(contract, "write", findings);
  if (Object.keys(write).length && !isWritePolicy(write.policy)) {
    findings.push(finding("error", "contract.write-policy", "unsupported `write.policy`"));
  }
  if (Object.keys(write).length && !isCurrentStatePolicy(write.current_state_policy)) {
    findings.push(finding("error", "contract.current-state-policy", "unsupported current-state policy"));
  }
  const history = mapping(contract, "history", findings);
  if (Object.keys(history).length && !isHistoryType(history.type)) {
    findings.push(finding("error", "contract.history", "`history.type` must be `git` or `none`"));
  }
  const sync = mapping(contract, "sync", findings);
  if (Object.keys(sync).length && sync.mode !== "none" && sync.mode !== "git-remote-push" && sync.mode !== "lifecycle-hook") {
    findings.push(finding("error", "contract.sync", "unsupported `sync.mode`"));
  }
  if (sync.mode === "lifecycle-hook" && !sync.adapter) {
    findings.push(finding("error", "contract.sync-adapter", "lifecycle sync requires `adapter`"));
  }
  if (sync.inbound !== void 0) {
    const inbound = sync.inbound;
    if (!isUnknownRecord(inbound) || inbound.mode !== "fast-forward" || typeof inbound.remote !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(inbound.remote) || typeof inbound.branch !== "string" || !inbound.branch || /[\s\0]/.test(inbound.branch)) {
      findings.push(finding("error", "contract.inbound", "`sync.inbound` requires fast-forward mode, a remote name and a branch"));
    }
    if (history.type !== "git") findings.push(finding("error", "contract.inbound-history", "inbound access requires Git history"));
  }
  const backup = mapping(contract, "backup", findings);
  if (Object.keys(backup).length && backup.mode !== "none" && backup.mode !== "lifecycle-hook") {
    findings.push(finding("error", "contract.backup", "unsupported `backup.mode`"));
  }
  if (backup.mode === "lifecycle-hook" && !backup.adapter) {
    findings.push(finding("error", "contract.backup-adapter", "lifecycle backup requires `adapter`"));
  }
  if (Object.hasOwn(contract, "content_checks")) {
    const contentChecks = mapping(contract, "content_checks", findings);
    if (contract.content_checks && typeof contract.content_checks === "object" && !Array.isArray(contract.content_checks) && (typeof contentChecks.adapter !== "string" || !KEBAB_CASE_ID_RE.test(contentChecks.adapter))) {
      findings.push(
        finding(
          "error",
          "contract.content-check-adapter",
          "`content_checks.adapter` must be a kebab-case ID"
        )
      );
    }
  }
  validatePathValues(contract.instruction_roots, { field: "instruction_roots", findings });
  const navigation = mapping(contract, "navigation", findings);
  validatePathValues(navigation.entrypoints, { field: "navigation.entrypoints", findings, requireNonempty: true });
  const profiles = contract.metadata_profiles ?? {};
  if (!profiles || typeof profiles !== "object" || Array.isArray(profiles)) {
    findings.push(finding("error", "contract.metadata-profiles", "`metadata_profiles` must be a mapping"));
  } else {
    for (const [name, profile] of Object.entries(profiles)) {
      if (!isUnknownRecord(profile)) {
        findings.push(finding("error", "contract.metadata-profile", `profile \`${name}\` must be a mapping`));
        continue;
      }
      if (!Array.isArray(profile.paths) || !profile.paths.length || profile.paths.some((item) => typeof item !== "string")) {
        findings.push(finding("error", "contract.metadata-paths", `profile \`${name}\` requires string paths`));
      } else {
        for (const profilePath of profile.paths) validatePathValue(profilePath, `metadata profile \`${name}\` path`, findings);
      }
      if (!Array.isArray(profile.required)) findings.push(finding("error", "contract.metadata-required", `profile \`${name}\` requires a field list`));
      if (profile.severity !== void 0 && profile.severity !== "error" && profile.severity !== "warning") {
        findings.push(finding("error", "contract.metadata-severity", `profile \`${name}\` has invalid severity`));
      }
    }
  }
  const focusViews = contract.focus_views ?? {};
  if (!focusViews || typeof focusViews !== "object" || Array.isArray(focusViews)) {
    findings.push(finding("error", "contract.focus-views", "`focus_views` must be a mapping"));
  } else {
    const subjectValues = new Set(values);
    for (const [name, view] of Object.entries(focusViews)) {
      if (!isUnknownRecord(view)) {
        findings.push(finding("error", "contract.focus-view", `focus view \`${name}\` must be a mapping`));
        continue;
      }
      if (typeof view.path !== "string") findings.push(finding("error", "contract.focus-path", `focus view \`${name}\` requires \`path\``));
      else validatePathValue(view.path, `focus view \`${name}\` path`, findings);
      if (typeof view.subject !== "string" || !subjectValues.has(view.subject)) findings.push(finding("error", "contract.focus-subject", `focus view \`${name}\` has unknown subject`));
      for (const key of ["max_active", "max_top"]) {
        const value = view[key];
        if (typeof value !== "number" || !Number.isInteger(value) || value < 1) findings.push(finding("error", `contract.focus-${key}`, `focus view \`${name}\` requires positive \`${key}\``));
      }
      if (typeof view.max_active === "number" && typeof view.max_top === "number" && Number.isInteger(view.max_active) && Number.isInteger(view.max_top) && view.max_active > view.max_top) {
        findings.push(finding("error", "contract.focus-limits", `focus view \`${name}\` has max_active > max_top`));
      }
    }
  }
  const privacy = contract.privacy ?? {};
  if (!isUnknownRecord(privacy)) {
    findings.push(finding("error", "contract.privacy", "`privacy.never_track` must be a string list"));
  } else {
    validatePathValues(privacy.never_track ?? [], { field: "privacy.never_track", findings });
  }
  return findings;
}

// src/knowledge-loom/git.ts
var import_node_child_process4 = require("node:child_process");
function localGitEnvironment(base = process.env) {
  return { ...base, GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" };
}
function gitOutput(root2, arguments_, env = process.env) {
  try {
    return (0, import_node_child_process4.execFileSync)("git", ["-C", root2, "-c", "core.fsmonitor=false", ...arguments_], {
      env: localGitEnvironment(env),
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"]
    });
  } catch {
    return null;
  }
}
function submoduleGitEnvironment(parent, env) {
  const names = gitOutput(parent, ["rev-parse", "--local-env-vars"], env)?.trim().split(/\r?\n/);
  if (!names?.includes("GIT_INDEX_FILE") || !names.includes("GIT_DIR") || !names.includes("GIT_WORK_TREE")) return null;
  const child = { ...env };
  for (const name of names) {
    if (name !== "GIT_CONFIG_PARAMETERS" && name !== "GIT_CONFIG_COUNT") delete child[name];
  }
  child.GIT_DIR = ".git";
  return child;
}

// src/knowledge-loom/registry.ts
function defaultRegistryPath(home = import_node_os3.default.homedir()) {
  return process.env.KNOWLEDGE_VAULT_REGISTRY ? import_node_path5.default.resolve(expandHome(process.env.KNOWLEDGE_VAULT_REGISTRY)) : import_node_path5.default.join(home, ".config", "knowledge-vault", "registry.yaml");
}
function loadRegistry(registryPath2 = defaultRegistryPath()) {
  const resolved = import_node_path5.default.resolve(expandHome(String(registryPath2)));
  if (!import_node_fs6.default.existsSync(resolved)) return { schema_version: 1, vaults: {} };
  let data;
  try {
    data = import_yaml2.default.parse(import_node_fs6.default.readFileSync(resolved, "utf8")) ?? {};
  } catch (error) {
    throw new ResolutionError(`${resolved}: invalid registry YAML: ${errorMessage(error)}`, { cause: error });
  }
  if (!isUnknownRecord(data) || data.schema_version !== 1 || !isUnknownRecord(data.vaults)) {
    throw new ResolutionError(`${resolved}: registry must have schema_version 1 and a vaults mapping`);
  }
  return { ...data, schema_version: 1, vaults: data.vaults };
}
function atomicWriteText(targetPath, rendered, { rename = import_node_fs6.default.renameSync } = {}) {
  import_node_fs6.default.mkdirSync(import_node_path5.default.dirname(targetPath), { recursive: true });
  const temporary = import_node_path5.default.join(import_node_path5.default.dirname(targetPath), `.${import_node_path5.default.basename(targetPath)}.${import_node_crypto3.default.randomBytes(8).toString("hex")}.tmp`);
  let descriptor;
  try {
    const existing = import_node_fs6.default.statSync(targetPath, { throwIfNoEntry: false });
    descriptor = import_node_fs6.default.openSync(temporary, "wx", existing ? existing.mode & 511 : 384);
    import_node_fs6.default.writeFileSync(descriptor, rendered, "utf8");
    import_node_fs6.default.fsyncSync(descriptor);
    import_node_fs6.default.closeSync(descriptor);
    descriptor = void 0;
    rename(temporary, targetPath);
    try {
      const directory = import_node_fs6.default.openSync(import_node_path5.default.dirname(targetPath), "r");
      try {
        import_node_fs6.default.fsyncSync(directory);
      } finally {
        import_node_fs6.default.closeSync(directory);
      }
    } catch {
    }
  } finally {
    if (descriptor !== void 0) import_node_fs6.default.closeSync(descriptor);
    import_node_fs6.default.rmSync(temporary, { force: true });
  }
}
function findAncestorVault(start) {
  let current = canonicalPath(start);
  if (import_node_fs6.default.statSync(current, { throwIfNoEntry: false })?.isFile()) current = import_node_path5.default.dirname(current);
  while (true) {
    if (import_node_fs6.default.statSync(import_node_path5.default.join(current, CONTRACT_NAME), { throwIfNoEntry: false })?.isFile()) return current;
    const parent = import_node_path5.default.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}
function registeredCandidates(registry) {
  const candidates = [];
  for (const [vaultId, record3] of Object.entries(registry.vaults ?? {})) {
    if (!isUnknownRecord(record3) || typeof record3.path !== "string") continue;
    const root2 = canonicalPath(record3.path);
    if (import_node_fs6.default.statSync(import_node_path5.default.join(root2, CONTRACT_NAME), { throwIfNoEntry: false })?.isFile()) candidates.push([vaultId, root2]);
  }
  return candidates;
}
function registeredVault(vaultId, registry) {
  const record3 = registry.vaults[vaultId];
  if (!record3) throw new ResolutionError(`unknown registered vault ID \`${vaultId}\``);
  if (!isUnknownRecord(record3) || typeof record3.path !== "string") {
    throw new ResolutionError(`invalid registered vault record \`${vaultId}\``);
  }
  const vault = loadVault(record3.path);
  if (vault.contract.vault_id !== vaultId) {
    throw new ResolutionError(`registered vault ID \`${vaultId}\` does not match contract ID \`${vault.contract.vault_id}\``);
  }
  return vault;
}
function requireProjectsMapping(projects) {
  if (!isUnknownRecord(projects)) {
    throw new ResolutionError("registry projects must be a mapping");
  }
  return projects;
}
function projectRecord(configuredRoot, record3, { matching = false } = {}) {
  if (!isUnknownRecord(record3) || typeof record3.vault_id !== "string" || !record3.vault_id) {
    throw new ResolutionError(`${matching ? "matching " : ""}project association \`${configuredRoot}\` must contain a vault_id`);
  }
  return { ...record3, vault_id: record3.vault_id };
}
function mainCheckoutEquivalent(start) {
  let current = canonicalPath(start);
  if (import_node_fs6.default.statSync(current, { throwIfNoEntry: false })?.isFile()) current = import_node_path5.default.dirname(current);
  const output = gitOutput(current, ["rev-parse", "--show-toplevel", "--git-common-dir"]);
  if (output === null) return null;
  const [worktreeOutput, commonDirectoryOutput] = output.trimEnd().split(/\r?\n/);
  if (!worktreeOutput || !commonDirectoryOutput) return null;
  const worktreeRoot = canonicalPath(worktreeOutput);
  const commonDirectory = import_node_path5.default.resolve(current, commonDirectoryOutput);
  if (import_node_path5.default.basename(commonDirectory) !== ".git") return null;
  const mainCheckout = canonicalPath(import_node_path5.default.dirname(commonDirectory));
  if (mainCheckout === worktreeRoot || !isWithin(worktreeRoot, current)) return null;
  return import_node_path5.default.join(mainCheckout, import_node_path5.default.relative(worktreeRoot, current));
}
function projectAssociation(start, registry) {
  if (registry.projects === void 0) return null;
  const projects = requireProjectsMapping(registry.projects);
  let current = canonicalPath(start);
  if (import_node_fs6.default.statSync(current, { throwIfNoEntry: false })?.isFile()) current = import_node_path5.default.dirname(current);
  const matches = [];
  for (const [configuredRoot, record3] of Object.entries(projects)) {
    const expandedRoot = expandHome(configuredRoot);
    if (!import_node_path5.default.isAbsolute(expandedRoot)) continue;
    const root2 = canonicalPath(expandedRoot);
    if (!isWithin(root2, current)) continue;
    const relative = import_node_path5.default.relative(root2, current);
    const distance = relative ? relative.split(import_node_path5.default.sep).length : 0;
    matches.push({ configuredRoot, record: record3, distance });
  }
  if (!matches.length) return null;
  const nearestDistance = Math.min(...matches.map((match) => match.distance));
  const nearest = matches.filter((match) => match.distance === nearestDistance);
  const vaultIds = new Set(nearest.map((match) => projectRecord(match.configuredRoot, match.record, { matching: true }).vault_id));
  if (vaultIds.size > 1) {
    throw new ResolutionError(`project association is ambiguous at \`${current}\`; matching roots resolve to: ${[...vaultIds].sort().join(", ")}`);
  }
  return nearest[0] ?? null;
}
function applicableVaultContext(cwd, registryPath2) {
  const ancestor3 = findAncestorVault(cwd);
  if (ancestor3) return { selection: { vault: loadVault(ancestor3), source: "ancestor-contract" }, registry: null };
  const registry = loadRegistry(registryPath2);
  const association = projectAssociation(cwd, registry) ?? (() => {
    const mainCheckout = mainCheckoutEquivalent(cwd);
    return mainCheckout ? projectAssociation(mainCheckout, registry) : null;
  })();
  const selection = association ? { vault: registeredVault(projectRecord(association.configuredRoot, association.record).vault_id, registry), source: "registry-association" } : null;
  return { selection, registry };
}
function resolveId(id, registryPath2) {
  return registeredVault(id, loadRegistry(registryPath2));
}
function resolveVault(selector = null, { cwd = process.cwd(), registryPath: registryPath2 = defaultRegistryPath() } = {}) {
  if (selector !== null && selector !== void 0) {
    const selectorPath = import_node_path5.default.resolve(cwd, expandHome(selector));
    const stat = import_node_fs6.default.statSync(selectorPath, { throwIfNoEntry: false });
    const root2 = stat && canonicalPath(stat.isDirectory() ? selectorPath : import_node_path5.default.dirname(selectorPath));
    if (!root2 || KEBAB_CASE_ID_RE.test(selector)) {
      const registry2 = loadRegistry(registryPath2);
      if (Object.hasOwn(registry2.vaults, selector)) {
        const record3 = registry2.vaults[selector];
        if (root2 && (!isUnknownRecord(record3) || typeof record3.path !== "string" || canonicalPath(record3.path) !== root2)) {
          throw new ResolutionError(`ambiguous vault selector: ${selector}. Use ./${selector} or --id ${selector}`);
        }
        return registeredVault(selector, registry2);
      }
    }
    if (root2) return loadVault(root2);
    throw new ResolutionError(`unknown vault selector: ${selector}`);
  }
  const { selection, registry } = applicableVaultContext(cwd, registryPath2);
  if (selection) return selection.vault;
  if (!registry) throw new ResolutionError("internal error: registry unavailable after vault resolution");
  const candidates = registeredCandidates(registry);
  if (candidates.length === 1) return registeredVault(candidates[0][0], registry);
  if (!candidates.length) throw new ResolutionError("no vault selected, no ancestor contract found, and registry has no valid vaults");
  throw new ResolutionError(`vault selection is ambiguous; choose one of: ${candidates.map(([vaultId]) => vaultId).join(", ")}`);
}
function resolveApplicableVault(options = {}) {
  return resolveApplicableSelection(options)?.vault ?? null;
}
function resolveApplicableSelection({ cwd = process.cwd(), registryPath: registryPath2 = defaultRegistryPath() } = {}) {
  return applicableVaultContext(cwd, registryPath2).selection;
}

// src/knowledge-loom/vault-lock.ts
var import_node_child_process5 = require("node:child_process");
var import_node_crypto4 = require("node:crypto");
var import_node_os4 = __toESM(require("node:os"), 1);
var import_promises = require("node:timers/promises");
var LOCK_REF = "refs/knowledge-loom/mutation-lock";
function command(root2, args, input) {
  return (0, import_node_child_process5.spawnSync)("git", ["-C", root2, ...args], { encoding: "utf8", input, timeout: 1e4 });
}
function deadOwner(root2, revision) {
  try {
    const result = command(root2, ["cat-file", "blob", revision]);
    const owner = JSON.parse(result.stdout);
    if (!isUnknownRecord(owner) || owner.host !== import_node_os4.default.hostname() || typeof owner.pid !== "number" || !Number.isInteger(owner.pid) || owner.pid < 1) return false;
    const pids = [owner.pid];
    if (owner.writer_pid !== void 0) {
      if (typeof owner.writer_pid !== "number" || !Number.isInteger(owner.writer_pid) || owner.writer_pid < 1) return false;
      pids.push(owner.writer_group === true ? -owner.writer_pid : owner.writer_pid);
    }
    return pids.every((pid) => {
      try {
        process.kill(pid, 0);
        return false;
      } catch (error) {
        return isUnknownRecord(error) && error.code === "ESRCH";
      }
    });
  } catch {
  }
  return false;
}
async function withVaultLock(root2, work, waitMs = 2e3) {
  const owner = { schema_version: 1, host: import_node_os4.default.hostname(), pid: process.pid, token: (0, import_node_crypto4.randomUUID)() };
  const hashed = command(root2, ["hash-object", "-w", "--stdin"], JSON.stringify(owner));
  if (hashed.error && "code" in hashed.error && hashed.error.code === "ENOENT") throw new Error("Git executable unavailable on the runtime tool PATH; configure Git for tool commands and retry", { cause: hashed.error });
  if (hashed.status !== 0) throw new Error("cannot create vault mutation lock");
  let revision = hashed.stdout.trim();
  const deadline = performance.now() + waitMs;
  do {
    const existing = command(root2, ["rev-parse", "--verify", "--quiet", LOCK_REF]);
    const current = existing.status === 0 ? existing.stdout.trim() : "0".repeat(revision.length);
    if (existing.status !== 0 || deadOwner(root2, current)) {
      const acquired = command(root2, ["-c", `core.hooksPath=${import_node_os4.default.devNull}`, "update-ref", LOCK_REF, revision, current]);
      if (acquired.status === 0) {
        try {
          return { acquired: true, value: await work((pid, group = false) => {
            const updated = command(root2, ["hash-object", "-w", "--stdin"], JSON.stringify({ ...owner, writer_pid: pid, writer_group: group }));
            const next = updated.stdout.trim();
            if (updated.status !== 0 || command(root2, ["-c", `core.hooksPath=${import_node_os4.default.devNull}`, "update-ref", LOCK_REF, next, revision]).status !== 0) throw new Error("cannot track the active writer");
            revision = next;
          }) };
        } finally {
          const released = command(root2, ["-c", `core.hooksPath=${import_node_os4.default.devNull}`, "update-ref", "-d", LOCK_REF, revision]);
          if (released.status !== 0) throw new Error("vault mutation lock release failed; inspect lock ownership before retrying");
        }
      }
    }
    if (performance.now() >= deadline) break;
    await (0, import_promises.setTimeout)(25);
  } while (true);
  return { acquired: false };
}
var LOCKED_COMMAND_GATE = `
const { spawn } = require("node:child_process");
process.stdin.once("data", () => {
  process.stdin.destroy();
  const child = spawn(process.argv[1], process.argv.slice(2), { stdio: ["ignore", "pipe", "pipe"] });
  const forward = (source, target) => {
    let disconnected = false;
    target.on("error", () => { disconnected = true; source.resume(); });
    target.on("drain", () => source.resume());
    source.on("data", (chunk) => {
      if (!disconnected && !target.write(chunk)) source.pause();
    });
  };
  forward(child.stdout, process.stdout);
  forward(child.stderr, process.stderr);
  child.once("error", () => { process.exitCode = 1; });
  child.once("close", (code) => { process.exitCode = code ?? 1; });
});
process.stdin.once("end", () => process.exit(1));
`;
function runLockedProcess(root2, executable, args, trackWriter, {
  stdout,
  stderr,
  timeoutMs,
  env = process.env
} = {}) {
  return new Promise((resolve, reject) => {
    const group = process.platform !== "win32";
    const child = (0, import_node_child_process5.spawn)(process.execPath, ["-e", LOCKED_COMMAND_GATE, "--", executable, ...args], { cwd: root2, env, detached: group, stdio: ["pipe", "pipe", "pipe"] });
    let failure;
    let timer;
    const stop = () => {
      try {
        if (child.pid) process.kill(group ? -child.pid : child.pid, "SIGKILL");
      } catch {
      }
    };
    child.stdout.on("data", (data) => stdout?.write(data.toString()));
    child.stderr.on("data", (data) => stderr?.write(data.toString()));
    child.on("error", (error) => {
      failure = error;
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (failure) reject(failure);
      else resolve(code ?? 1);
    });
    child.stdin.on("error", (error) => {
      failure = error;
      stop();
    });
    try {
      if (child.pid) {
        trackWriter(child.pid, group);
        child.stdin.end("start");
      }
    } catch (error) {
      failure = error;
      stop();
    }
    if (timeoutMs !== void 0) timer = globalThis.setTimeout(() => {
      failure = new Error("locked command timed out");
      stop();
    }, timeoutMs);
  });
}

// src/maintenance/exchange.ts
var EXCHANGE = `
import ctypes, os, sys
libc = ctypes.CDLL(None, use_errno=True)
a, b = os.fsencode(sys.argv[1]), os.fsencode(sys.argv[2])
if sys.platform == 'darwin':
    fn = libc.renamex_np
    fn.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_uint]
    result = fn(a, b, 2)
elif sys.platform.startswith('linux'):
    fn = libc.renameat2
    fn.argtypes = [ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_char_p, ctypes.c_uint]
    result = fn(-100, a, -100, b, 2)
else:
    raise RuntimeError('atomic adoption requires macOS or Linux')
if result != 0:
    error = ctypes.get_errno()
    raise OSError(error, os.strerror(error))
`;
async function exchangeInstallation(root2, target, backup, trackWriter) {
  let diagnostic = "";
  const status = await runLockedProcess(root2, "python3", ["-c", EXCHANGE, target, backup], trackWriter, {
    timeoutMs: 1e4,
    stderr: { write(message) {
      diagnostic += message;
    } }
  });
  if (status !== 0) throw new Error(`atomic adoption unavailable; original installation preserved: ${diagnostic.trim()}`);
}

// src/maintenance/configuration.ts
function permission(file) {
  const stat = import_node_fs7.default.lstatSync(file);
  if (!stat.isFile() || stat.nlink !== 1 || stat.mode & 18 || stat.uid !== process.getuid?.()) throw new Error("unsafe configuration: " + file);
  return [stat.mode, stat.uid, stat.gid].join("/");
}
function observe(file) {
  if (!import_node_fs7.default.lstatSync(file, { throwIfNoEntry: false })) return { permission: null, text: "" };
  return { permission: permission(file), text: import_node_fs7.default.readFileSync(file, "utf8") };
}
function check(intent) {
  const current = observe(intent.path);
  const original = observe(intent.original);
  if (current.text === intent.after && current.permission && (intent.permission === null || current.permission === intent.permission)) {
    if (intent.before === intent.after || original.text === intent.before && original.permission === intent.permission) return true;
  } else if (current.text === intent.before && current.permission === intent.permission && (!original.permission || original.text === intent.after)) return false;
  throw new Error(`configuration changed during setup; inspect ${intent.path} and preserved ${intent.original}`);
}
function beginConfiguration(root2, changes, supervised, automatic = false, native = false, review, github) {
  const marker = import_node_path6.default.join(root2, "configuring");
  if (!import_node_fs7.default.existsSync(marker)) {
    const intents = changes.map((change) => ({
      ...change,
      permission: observe(change.path).permission,
      original: import_node_path6.default.join(import_node_path6.default.dirname(change.path), ".loom-" + (0, import_node_crypto5.randomUUID)())
    }));
    atomicWriteText(marker, JSON.stringify({ intents, supervised, automatic, native, review, github }));
  }
  const saved = JSON.parse(import_node_fs7.default.readFileSync(marker, "utf8"));
  if (saved.github !== github || !!saved.native !== native || saved.review !== void 0 && saved.review !== review || !!saved.automatic !== automatic || saved.supervised !== supervised || saved.intents.length !== changes.length) throw new Error("resume with original setup options");
  for (const [index, intent] of saved.intents.entries()) {
    if (intent.path !== changes[index]?.path || intent.after !== changes[index]?.after || import_node_path6.default.dirname(intent.original) !== import_node_path6.default.dirname(intent.path) || !/^\.loom-[a-f0-9-]+$/.test(import_node_path6.default.basename(intent.original))) throw new Error("configuration changed during recovery");
    check(intent);
  }
  return async (trackWriter) => {
    for (const intent of saved.intents) {
      if (check(intent)) continue;
      import_node_fs7.default.mkdirSync(import_node_path6.default.dirname(intent.path), { recursive: true });
      if (intent.permission === null) {
        import_node_fs7.default.writeFileSync(intent.path, intent.after, { flag: "wx", mode: 384 });
      } else {
        if (!import_node_fs7.default.existsSync(intent.original)) {
          import_node_fs7.default.writeFileSync(intent.original, intent.after, { flag: "wx", mode: 384 });
          import_node_fs7.default.chmodSync(intent.original, import_node_fs7.default.lstatSync(intent.path).mode & 511);
        }
        await exchangeInstallation(root2, intent.path, intent.original, trackWriter);
      }
      if (!check(intent)) throw new Error("configuration did not converge");
    }
    return () => {
      if (!saved.intents.every(check)) throw new Error("configuration changed before activation");
      import_node_fs7.default.unlinkSync(marker);
    };
  };
}

// src/maintenance/bindings.ts
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (isUnknownRecord(value)) return "{" + Object.keys(value).sort().map((key) => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  return JSON.stringify(value);
}
function codexState(home) {
  const file = import_node_path7.default.join(home, ".codex/config.toml");
  if (!import_node_fs8.default.lstatSync(file, { throwIfNoEntry: false })) return {};
  permission(file);
  const parsed = (0, import_node_child_process6.spawnSync)("python3", ["-I", "-B", "-c", `
import sys,json,tomllib
c=tomllib.loads(sys.stdin.buffer.read().decode("utf8"))
for section in [c,*c.get("profiles",{}).values()]:
    features=section.get("features",{})
    if any(features.get(k,True) is not True for k in ("hooks","codex_hooks")):
        sys.exit(2)
    if section is not c and "hooks" in section: sys.exit(3)
for name,plugin in c.get("plugins",{}).items():
    if name.split("@")[0]=="knowledge-loom" and plugin.get("enabled") is not False: sys.exit(3)
hooks=c.get("hooks",{})
if set(hooks)-{"state"}: sys.exit(3)
print(json.dumps(hooks.get("state",{}),allow_nan=False))
`], { input: import_node_fs8.default.readFileSync(file), encoding: "utf8", timeout: 5e3 });
  if (parsed.status === 2) throw new Error("Codex hooks disabled");
  if (parsed.status !== 0) throw new Error("unverified Codex hook configuration (requires Python 3.11+ and no conflicting owners)");
  const state = JSON.parse(parsed.stdout);
  if (!isUnknownRecord(state)) throw new Error("invalid Codex hook state");
  return state;
}
function bindingSnapshot(home, changes) {
  const evidence = [];
  const decisions = [];
  for (const change of changes.filter((item) => item.path.endsWith(".json"))) {
    const codex = change.path.endsWith("/.codex/hooks.json");
    const state = codex ? codexState(home) : {};
    const hooks = JSON.parse(change.after).hooks;
    for (const [event, key] of [["SessionStart", "session_start"], ["UserPromptSubmit", "user_prompt_submit"], ["PreToolUse", "pre_tool_use"]]) {
      if (codex && event === "PreToolUse") continue;
      const others = [];
      let managedSeen = false;
      for (const [index, group] of hooks[event].entries()) {
        if (!Array.isArray(group?.hooks)) throw new Error("invalid hook group");
        const managed = group.hooks.some((hook) => hook.command?.includes("knowledge-loom/maintenance.cjs"));
        if (managed) {
          managedSeen = true;
          evidence.push(canonical([change.path, event, group]));
        } else {
          const disjoint = event === "PreToolUse" && typeof group.matcher === "string" && group.matcher.split("|").every((name) => ["Bash", "Edit", "Write", "Glob", "Grep"].includes(name));
          others.push([group, disjoint ? null : managedSeen]);
        }
        if (!codex) continue;
        for (const [slot, hook] of group.hooks.entries()) {
          const id = change.path + ":" + key + ":" + index + ":" + slot;
          if (!Object.hasOwn(state, id)) continue;
          const original = JSON.parse(change.before || "{}").hooks?.[event]?.[index];
          if (canonical(original) !== canonical(group)) throw new Error("cannot transfer Codex decision to another command");
          const decision = state[id];
          if (!isUnknownRecord(decision) || "enabled" in decision && typeof decision.enabled !== "boolean" || managed && decision.enabled === false) throw new Error("disabled or invalid managed hook decision");
          decisions.push({ event, command: hook.command, matcher: group.matcher, decision });
          evidence.push(canonical([event, group, slot, decision]));
          delete state[id];
        }
      }
      evidence.push(canonical([change.path, event, others]));
    }
    for (const id of Object.keys(state)) {
      if (id.startsWith(change.path + ":session_start:") || id.startsWith(change.path + ":user_prompt_submit:")) throw new Error("unresolved Codex hook decision");
    }
  }
  const hash = (0, import_node_crypto6.createHash)("sha256").update(canonical(evidence.sort())).digest("hex");
  return { hash, decisions };
}

// src/knowledge-loom/governance.ts
var import_node_crypto7 = require("node:crypto");
var import_node_fs9 = __toESM(require("node:fs"), 1);
function validateAuthority(vault) {
  const errors = validateContractData(vault.contract).filter((item) => item.severity === "error");
  if (errors.length) throw new ContractError(`invalid contract: ${errors.map((item) => item.message).join("; ")}`);
  const contract = vault.contract;
  const navigation = isUnknownRecord(contract.navigation) ? contract.navigation : {};
  const files = [contract.instruction_roots, navigation.entrypoints].flatMap((value) => Array.isArray(value) ? value : []);
  const views = isUnknownRecord(contract.focus_views) ? contract.focus_views : {};
  for (const view of Object.values(views)) if (isUnknownRecord(view)) files.push(view.path);
  for (const relative of files) {
    const resolved = resolveVaultPath(vault.root, relative);
    if (!resolved || !import_node_fs9.default.statSync(resolved, { throwIfNoEntry: false })?.isFile()) throw new ContractError("contract file is missing or crosses the vault boundary");
  }
  const profiles = isUnknownRecord(contract.metadata_profiles) ? contract.metadata_profiles : {};
  const privacy = isUnknownRecord(contract.privacy) ? contract.privacy : {};
  const patterns = Array.isArray(privacy.never_track) ? [...privacy.never_track] : [];
  for (const profile of Object.values(profiles)) if (isUnknownRecord(profile) && Array.isArray(profile.paths)) patterns.push(...profile.paths);
  for (const pattern of patterns) if (!resolveVaultPatternPrefix(vault.root, pattern)) throw new ContractError("contract pattern crosses the vault boundary");
}
function governanceEvidence(vault, operation, options, issued = Date.now()) {
  if (!options.session?.trim() || !["access", "sync"].includes(operation)) throw new Error("govern requires --session and --operation access or sync");
  validateAuthority(vault);
  const sync = isUnknownRecord(vault.contract.sync) ? vault.contract.sync : {};
  const inbound = isUnknownRecord(sync.inbound) ? sync.inbound : {};
  if (options.enable_inbound && (operation !== "access" || !options.remote || !options.branch)) {
    throw new ContractError("inbound configuration requires access, --remote and --branch");
  }
  if (!options.enable_inbound && (options.remote || options.branch || options.apply)) throw new ContractError("configuration requires --enable-inbound");
  if (options.resolution && operation !== "sync") throw new ContractError("resolution requires sync");
  const remote = options.enable_inbound ? options.remote : inbound.remote;
  const target = typeof remote === "string" ? [
    gitOutput(vault.root, ["symbolic-ref", "--quiet", "HEAD"]),
    gitOutput(vault.root, ["remote", "get-url", "--all", "--", remote]),
    gitOutput(vault.root, ["remote", "get-url", "--push", "--all", "--", remote])
  ] : null;
  const registry = canonicalPath(options.registry ?? defaultRegistryPath());
  const files = [vault.contractPath, ...vault.contract.instruction_roots.map((relative) => resolveVaultPath(vault.root, relative))];
  if (import_node_fs9.default.existsSync(registry)) files.push(registry);
  if (options.resolution) {
    const stat = import_node_fs9.default.lstatSync(options.resolution);
    if (!stat.isFile() || stat.size > 262144) throw new ContractError("resolution must be a bounded JSON file");
    files.push(options.resolution);
  }
  const digest2 = (0, import_node_crypto7.createHash)("sha256").update(JSON.stringify([
    issued,
    options.session,
    operation,
    vault.root,
    registry,
    target,
    options.enable_inbound ? [remote, options.branch, !!options.apply] : null,
    !!options.resolution,
    files.map((file) => [import_node_fs9.default.realpathSync(file), (0, import_node_crypto7.createHash)("sha256").update(import_node_fs9.default.readFileSync(file)).digest("hex")])
  ])).digest("hex");
  return issued + "." + digest2;
}
function requireGovernance(vault, operation, options) {
  const issued = Number(options.governed?.split(".")[0]);
  const age = Date.now() - issued;
  if (!Number.isSafeInteger(issued) || age < 0 || age > 3e5 || options.governed !== governanceEvidence(vault, operation, options, issued)) {
    throw new ContractError("missing or stale --governed evidence. Read the contract and every instruction root, then run govern for this session and operation if authorized");
  }
}

// src/maintenance/runtime.ts
var import_node_fs17 = __toESM(require("node:fs"), 1);
var import_node_crypto13 = require("node:crypto");
var import_node_path15 = __toESM(require("node:path"), 1);
var import_node_os7 = __toESM(require("node:os"), 1);
var import_node_child_process12 = require("node:child_process");

// src/maintenance/version.ts
function parseStableVersion(value) {
  if (typeof value !== "string" || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) return void 0;
  const parts = value.split(".").map(Number);
  if (!parts.every(Number.isSafeInteger)) return void 0;
  return [parts[0], parts[1], parts[2]];
}
function isStableVersion(value) {
  return parseStableVersion(value) !== void 0;
}
function compareVersions(a, b) {
  const left = parseStableVersion(a), right = parseStableVersion(b);
  if (!left || !right) throw new Error("invalid stable version");
  for (const index of [0, 1, 2]) if (left[index] !== right[index]) return left[index] - right[index];
  return 0;
}

// src/maintenance/bundle.ts
var import_node_fs10 = __toESM(require("node:fs"), 1);
var import_node_path8 = __toESM(require("node:path"), 1);
var import_node_crypto8 = require("node:crypto");
var import_node_child_process7 = require("node:child_process");
var SKILLS = ["use-knowledge-vault", "init-knowledge-vault", "audit-knowledge-vault", "manage-current-focus"];
function fingerprint(root2) {
  const hash = (0, import_node_crypto8.createHash)("sha256");
  const visit = (directory) => {
    for (const entry2 of import_node_fs10.default.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const candidate = import_node_path8.default.join(directory, entry2.name);
      hash.update(JSON.stringify(import_node_path8.default.relative(root2, candidate)));
      if (entry2.isDirectory()) {
        hash.update("directory");
        visit(candidate);
      } else if (entry2.isFile()) {
        const contents = import_node_fs10.default.readFileSync(candidate);
        hash.update(JSON.stringify(["file", contents.length, import_node_fs10.default.statSync(candidate).mode & 511]));
        hash.update(contents);
      } else throw new Error(`unsupported file in bundle: ${candidate}`);
    }
  };
  visit(root2);
  return hash.digest("hex");
}
function validateBundle(root2) {
  const manifest = JSON.parse(import_node_fs10.default.readFileSync(import_node_path8.default.join(root2, "package.json"), "utf8"));
  if (!manifest || typeof manifest !== "object" || !("version" in manifest) || typeof manifest.version !== "string" || !isStableVersion(manifest.version)) throw new Error("invalid stable bundle version");
  let runner;
  const shared = /* @__PURE__ */ new Map();
  for (const name of SKILLS) {
    const skill = import_node_path8.default.join(root2, "skills", name);
    fingerprint(skill);
    const requiredFiles = ["licenses/yaml.txt", "references/protocol.md", "references/synchronization.md"];
    if (name === "init-knowledge-vault" || name === "audit-knowledge-vault") {
      for (const legacy of ["references/contract-schema.md", "references/governed/contract-schema.md"]) {
        if (import_node_fs10.default.existsSync(import_node_path8.default.join(skill, legacy))) throw new Error("incompatible legacy contract schema layout");
      }
      requiredFiles.push("references/managed/contract-schema.md");
    }
    for (const required of requiredFiles) {
      const file = import_node_path8.default.join(skill, required);
      if (!import_node_fs10.default.lstatSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(`missing bundle file: ${required}`);
      const text = import_node_fs10.default.readFileSync(file, "utf8");
      if (!text.trim() || shared.has(required) && shared.get(required) !== text) throw new Error("incoherent bundle file: " + required);
      shared.set(required, text);
    }
    if (!import_node_fs10.default.readFileSync(import_node_path8.default.join(skill, "SKILL.md"), "utf8").includes(`name: ${name}`)) throw new Error(`invalid skill: ${name}`);
    const script = import_node_path8.default.join(skill, "scripts", "knowledge-loom.mjs");
    const contents = import_node_fs10.default.readFileSync(script, "utf8");
    if (runner !== void 0 && contents !== runner) throw new Error("incoherent bundle runners");
    runner = contents;
    if ((0, import_node_child_process7.spawnSync)(process.execPath, ["--check", script], { timeout: 1e4 }).status !== 0) throw new Error("invalid bundle runner");
  }
  return manifest.version;
}
function copyBundle(source, destination) {
  validateBundle(source);
  import_node_fs10.default.mkdirSync(destination, { recursive: true });
  import_node_fs10.default.copyFileSync(import_node_path8.default.join(source, "package.json"), import_node_path8.default.join(destination, "package.json"));
  for (const name of SKILLS) import_node_fs10.default.cpSync(import_node_path8.default.join(source, "skills", name), import_node_path8.default.join(destination, "skills", name), { recursive: true });
  import_node_fs10.default.mkdirSync(import_node_path8.default.join(destination, "managed"), { recursive: true });
  import_node_fs10.default.copyFileSync(import_node_path8.default.join(source, INTERFACE), import_node_path8.default.join(destination, INTERFACE));
  import_node_fs10.default.copyFileSync(import_node_path8.default.join(source, RUNNER), import_node_path8.default.join(destination, RUNNER));
  if (import_node_fs10.default.existsSync(import_node_path8.default.join(source, "data-integrity-advisories.json"))) import_node_fs10.default.copyFileSync(import_node_path8.default.join(source, "data-integrity-advisories.json"), import_node_path8.default.join(destination, "data-integrity-advisories.json"));
  validateBundle(destination);
}
function readAdvisories(root2) {
  const file = import_node_path8.default.join(root2, "data-integrity-advisories.json");
  if (!import_node_fs10.default.existsSync(file)) return [];
  const data = JSON.parse(import_node_fs10.default.readFileSync(file, "utf8"));
  if (!Array.isArray(data)) throw new Error("invalid data-integrity advisories");
  return data.map((item) => {
    if (!item || typeof item !== "object" || !("id" in item) || typeof item.id !== "string" || !("message" in item) || typeof item.message !== "string" || !("url" in item) || typeof item.url !== "string" || !item.url.startsWith("https://github.com/magickaichen/knowledge-loom/") || !("affectedVersions" in item) || !Array.isArray(item.affectedVersions) || !item.affectedVersions.every((version) => typeof version === "string" && isStableVersion(version))) throw new Error("invalid data-integrity advisory");
    return { id: item.id, message: item.message, url: item.url, affectedVersions: item.affectedVersions };
  });
}

// src/maintenance/maintenance.ts
var import_node_child_process8 = require("node:child_process");
var import_node_fs12 = __toESM(require("node:fs"), 1);
var import_node_path10 = __toESM(require("node:path"), 1);
var import_node_crypto10 = require("node:crypto");

// src/maintenance/releases.ts
var import_node_fs11 = __toESM(require("node:fs"), 1);
var import_node_path9 = __toESM(require("node:path"), 1);

// node_modules/fflate/esm/index.mjs
var import_module = require("module");
var require2 = (0, import_module.createRequire)("/");
var _a;
var Worker;
var isMarkedAsUntransferable;
try {
  _a = require2("worker_threads"), Worker = _a.Worker, isMarkedAsUntransferable = _a.isMarkedAsUntransferable;
} catch (e) {
}
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0;
  if (!sl || st.f && !st.l)
    return buf || new u8(0);
  var noBuf = !buf;
  var resize = noBuf || st.i != 2;
  var noSt = st.i;
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  var tbts = sl * 8;
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, t), bt);
        st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final);
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var et = /* @__PURE__ */ new u8(0);
var b2 = function(d, b) {
  return d[b] | d[b + 1] << 8;
};
var b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var b8 = function(d, b) {
  return b4(d, b) + b4(d, b + 4) * 4294967296;
};
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
var dutf8 = function(d) {
  for (var r = "", i2 = 0; ; ) {
    var c = d[i2++];
    var eb = (c > 127) + (c > 223) + (c > 239);
    if (i2 + eb > d.length)
      return { s: r, r: slc(d, i2 - 1) };
    if (!eb)
      r += String.fromCharCode(c);
    else if (eb == 3) {
      c = ((c & 15) << 18 | (d[i2++] & 63) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
    } else if (eb & 1)
      r += String.fromCharCode((c & 31) << 6 | d[i2++] & 63);
    else
      r += String.fromCharCode((c & 15) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63);
  }
};
function strFromU8(dat, latin1) {
  if (latin1) {
    var r = "";
    for (var i2 = 0; i2 < dat.length; i2 += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
    return r;
  } else if (td) {
    return td.decode(dat);
  } else {
    var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
    if (r.length)
      err(8);
    return s;
  }
}
var slzh = function(d, b) {
  return b + 30 + b2(d, b + 26) + b2(d, b + 28);
};
var zh = function(d, b, z) {
  var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = strFromU8(d.subarray(b + 46, b + 46 + fnl), !(b2(d, b + 8) & 2048)), es = b + 46 + fnl;
  var _a2 = z64hs(d, es, efl, z, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a2[0], su = _a2[1], off = _a2[2];
  return [b2(d, b + 10), sc, su, fn, es + efl + b2(d, b + 32), off];
};
var z64hs = function(d, b, l, z, sc, su, off) {
  var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e = b + l;
  var nf = nsc + nsu + noff;
  if (z && nf) {
    for (; b + 4 < e; b += 4 + b2(d, b + 2)) {
      if (b2(d, b) == 1) {
        return [
          nsc ? b8(d, b + 4 + 8 * nsu) : sc,
          nsu ? b8(d, b + 4) : su,
          noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
          1
        ];
      }
    }
    if (z < 2)
      err(13);
  }
  return [sc, su, off, 0];
};
function unzipSync(data, opts) {
  var files = {};
  var e = data.length - 22;
  for (; b4(data, e) != 101010256; --e) {
    if (!e || data.length - e > 65558)
      err(13);
  }
  ;
  var c = b2(data, e + 8);
  if (!c)
    return {};
  var o = b4(data, e + 16);
  var z = b4(data, e - 20) == 117853008;
  if (z) {
    var ze = b4(data, e - 12);
    z = b4(data, ze) == 101075792;
    if (z) {
      c = b4(data, ze + 32);
      o = b4(data, ze + 48);
    }
  }
  var fltr = opts && opts.filter;
  for (var i2 = 0; i2 < c; ++i2) {
    var _a2 = zh(data, o, z), c_2 = _a2[0], sc = _a2[1], su = _a2[2], fn = _a2[3], no = _a2[4], off = _a2[5], b = slzh(data, off);
    o = no;
    if (!fltr || fltr({
      name: fn,
      size: sc,
      originalSize: su,
      compression: c_2
    })) {
      if (!c_2)
        files[fn] = slc(data, b, b + sc);
      else if (c_2 == 8)
        files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
      else
        err(14, "unknown compression type " + c_2);
    }
  }
  return files;
}

// src/maintenance/releases.ts
var import_node_crypto9 = require("node:crypto");
function releaseMode(relative) {
  return relative.endsWith("/scripts/knowledge-loom.mjs") ? 493 : 420;
}
var REPOSITORY = "magickaichen/knowledge-loom";
var API = `https://api.github.com/repos/${REPOSITORY}/`;
function verifyOrigin(endpoint, value) {
  const route2 = endpoint.split("?")[0].replace("git/ref/", "git/refs/");
  const matches = (item) => {
    if (!item || typeof item !== "object" || !("url" in item) || typeof item.url !== "string") return false;
    if (route2 !== "releases") return item.url === API + route2;
    const prefix = API + "releases/";
    return item.url.startsWith(prefix) && /^\d+$/.test(item.url.slice(prefix.length));
  };
  if (!(route2 === "releases" ? Array.isArray(value) && value.every(matches) : matches(value))) {
    throw new Error("unsafe GitHub release origin");
  }
}
async function download(url) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(3e4), headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`release request failed: HTTP ${response.status}`);
  if (!response.body) throw new Error("empty release response");
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 32 * 1024 * 1024) throw new Error("release response exceeds 32 MiB");
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
  return Buffer.concat(chunks);
}
async function json(endpoint) {
  return JSON.parse(Buffer.from(await download(`${API}${endpoint}`)).toString("utf8"));
}
function record(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid release response");
  return value;
}
var GitHubReleases = class {
  json;
  constructor(home, authorized) {
    const read = authorized ? githubReader(home) : void 0;
    this.json = read ? async (endpoint) => {
      const value = read(endpoint);
      verifyOrigin(endpoint, value);
      return value;
    } : json;
  }
  async list() {
    const releases = [];
    for (let page = 1; page <= 10; page++) {
      const data = await this.json(`releases?per_page=100&page=${page}`);
      if (!Array.isArray(data)) throw new Error("invalid release listing");
      for (const item of data) {
        const release = record(item);
        if (typeof release.tag_name !== "string" || (!release.tag_name.startsWith("v") || !isStableVersion(release.tag_name.slice(1)))) continue;
        releases.push({ version: release.tag_name.slice(1), revision: "", published: release.draft === false && typeof release.published_at === "string", prerelease: release.prerelease !== false });
      }
      if (data.length < 100) return releases;
    }
    throw new Error("release listing exceeds pagination limit");
  }
  async resolve(release) {
    let reference = record(await this.json(`git/ref/tags/v${release.version}`));
    for (let depth = 0; depth < 8; depth++) {
      const object = record(reference.object);
      if (typeof object.sha !== "string" || !/^[a-f0-9]{40}$/.test(object.sha)) throw new Error("invalid release revision");
      if (object.type === "commit") return { ...release, revision: object.sha };
      if (object.type !== "tag") throw new Error("release tag does not point to a commit");
      reference = record(await this.json(`git/tags/${object.sha}`));
    }
    throw new Error("release tag nesting exceeds limit");
  }
  async stage(release, destination) {
    if (!/^[a-f0-9]{40}$/.test(release.revision)) throw new Error("release must resolve to a specific revision");
    const prefix = `knowledge-loom-${release.revision}/`;
    const include = (relative) => relative === INTERFACE || relative === RUNNER || relative === "package.json" || relative === "data-integrity-advisories.json" || SKILLS.some((name) => relative.startsWith(`skills/${name}/`));
    const commit = record(await this.json(`git/commits/${release.revision}`));
    const tree = record(commit.tree).sha;
    if (commit.sha !== release.revision || typeof tree !== "string" || !/^[a-f0-9]{40}$/.test(tree)) throw new Error("release tree mismatch");
    const listing = record(await this.json(`git/trees/${tree}?recursive=1`));
    if (listing.sha !== tree || listing.truncated !== false || !Array.isArray(listing.tree)) throw new Error("incomplete release tree");
    const expected = /* @__PURE__ */ new Map();
    for (const item of listing.tree) {
      const entry2 = record(item);
      if (typeof entry2.path !== "string" || !include(entry2.path) || entry2.type === "tree") continue;
      if (entry2.type !== "blob" || !["100644", "100755"].includes(String(entry2.mode)) || typeof entry2.sha !== "string") throw new Error("unsafe release entry");
      if (entry2.mode !== "100" + releaseMode(entry2.path).toString(8)) throw new Error("unsafe Git mode: " + entry2.path);
      expected.set(entry2.path, entry2.sha);
    }
    let expanded = 0;
    const files = unzipSync(await download(`https://codeload.github.com/${REPOSITORY}/zip/${release.revision}`), {
      filter(file) {
        if (!file.name.startsWith(prefix)) return false;
        const relative = file.name.slice(prefix.length);
        if (!include(relative) || file.name.endsWith("/")) return false;
        if (relative.split("/").some((part) => part === ".." || part === "." || part.includes("\\"))) throw new Error("unsafe release path");
        expanded += file.originalSize;
        if (expanded > 64 * 1024 * 1024) throw new Error("expanded release exceeds 64 MiB");
        return true;
      }
    });
    for (const [name, contents] of Object.entries(files)) {
      const relative = name.slice(prefix.length);
      const blob = (0, import_node_crypto9.createHash)("sha1").update(`blob ${contents.length}\0`).update(contents).digest("hex");
      if (expected.get(relative) !== blob) throw new Error(`release integrity mismatch: ${relative}`);
      expected.delete(relative);
      const target = import_node_path9.default.join(destination, relative);
      import_node_fs11.default.mkdirSync(import_node_path9.default.dirname(target), { recursive: true });
      import_node_fs11.default.writeFileSync(target, contents, { flag: "wx" });
      import_node_fs11.default.chmodSync(target, releaseMode(relative));
      if ((import_node_fs11.default.statSync(target).mode & 511) !== releaseMode(relative)) throw new Error("unsafe installed mode: " + relative);
    }
    if (expected.size) throw new Error("missing release files");
  }
};

// src/maintenance/maintenance.ts
var previousLauncher = "e55c98b091b9be29fb226b80c6d5bb95fc702df92004818c9e614bed67e1e775";
function sameSkills(a, b) {
  return SKILLS.every((name) => a.fingerprints[name] === b.fingerprints[name]);
}
function skillHashes(bundle) {
  return Object.fromEntries(SKILLS.map((name) => [name, fingerprint(import_node_path10.default.join(bundle, "skills", name))]));
}
function flushDirectory(directory) {
  const fd2 = import_node_fs12.default.openSync(directory, "r");
  try {
    import_node_fs12.default.fsyncSync(fd2);
  } finally {
    import_node_fs12.default.closeSync(fd2);
  }
}
function switchBundle(root2, staged) {
  const pointer = import_node_path10.default.join(root2, `current.${(0, import_node_crypto10.randomUUID)()}`);
  import_node_fs12.default.symlinkSync(staged, pointer);
  import_node_fs12.default.renameSync(pointer, import_node_path10.default.join(root2, "current"));
  flushDirectory(root2);
}
function save(file, value) {
  const temporary = `${file}.${(0, import_node_crypto10.randomUUID)()}.tmp`;
  const fd2 = import_node_fs12.default.openSync(temporary, "wx", 384);
  try {
    import_node_fs12.default.writeFileSync(fd2, JSON.stringify(value, null, 2));
    import_node_fs12.default.fsyncSync(fd2);
  } finally {
    import_node_fs12.default.closeSync(fd2);
  }
  import_node_fs12.default.renameSync(temporary, file);
  flushDirectory(import_node_path10.default.dirname(file));
}
function sealBindings(root2, supervised) {
  const file = import_node_path10.default.join(root2, "state.json");
  const state = JSON.parse(import_node_fs12.default.readFileSync(file, "utf8"));
  verifyTree(root2, state);
  verifyLinks(root2, state.links, state);
  if (import_node_fs12.default.realpathSync(import_node_path10.default.join(root2, "current")) !== state.bundle || import_node_fs12.default.readFileSync(import_node_path10.default.join(root2, "maintenance.cjs"), "utf8") !== launcher) throw new Error("owner changed before activation");
  state.bindingsHash = digest(import_node_path10.default.join(root2, "runtimes.json"));
  delete state.completedExit;
  state.supervised = supervised;
  save(file, state);
}
function preserveDirectories(previous, candidate) {
  const visit = (before, after) => {
    const original = import_node_fs12.default.lstatSync(before);
    const next = import_node_fs12.default.lstatSync(after);
    if (!next.isDirectory() || original.uid !== next.uid || original.gid !== next.gid || (original.mode & 4095) !== (next.mode & 4095)) throw new Error("directory permissions changed: " + before);
    for (const entry2 of import_node_fs12.default.readdirSync(before, { withFileTypes: true })) {
      if (!entry2.isDirectory()) continue;
      const target = import_node_path10.default.join(after, entry2.name);
      if (import_node_fs12.default.existsSync(target)) visit(import_node_path10.default.join(before, entry2.name), target);
    }
  };
  visit(previous, candidate);
}
function verifyTree(root2, active) {
  if (import_node_path10.default.dirname(active.bundle) !== import_node_path10.default.join(root2, "bundles") || import_node_fs12.default.realpathSync(active.bundle) !== active.bundle || fingerprint(active.bundle) !== active.tree) throw new Error("local modification in managed bundle; inspect installation");
}
function verifyLinks(root2, links, active) {
  for (const link of links) {
    const name = import_node_path10.default.basename(link.target);
    const expected = import_node_path10.default.join(root2, "current", "skills", name);
    if (!import_node_fs12.default.lstatSync(link.target).isSymbolicLink() || import_node_fs12.default.readlinkSync(link.target) !== expected || fingerprint(link.target) !== active.fingerprints[name]) throw new Error(`local modification collision: ${link.target}`);
  }
}
function installationRoute(target) {
  let directory = import_node_path10.default.dirname(target);
  while (true) {
    for (const file of ["skills-lock.json", ".skill-lock.json"]) {
      const candidate = import_node_path10.default.join(directory, file);
      if (!import_node_fs12.default.existsSync(candidate)) continue;
      const metadata = JSON.parse(import_node_fs12.default.readFileSync(candidate, "utf8"));
      if (metadata && typeof metadata === "object" && "skills" in metadata && metadata.skills && typeof metadata.skills === "object" && import_node_path10.default.basename(target) in metadata.skills) return "skills-cli";
    }
    const parent = import_node_path10.default.dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  return import_node_fs12.default.lstatSync(target).isSymbolicLink() ? "symlink" : "copy";
}
async function finishAdoption(root2, state, trackWriter) {
  const current = import_node_path10.default.join(root2, "current");
  if (!import_node_fs12.default.lstatSync(current, { throwIfNoEntry: false })) import_node_fs12.default.symlinkSync(state.bundle, current);
  else if (import_node_fs12.default.realpathSync(current) !== state.bundle) throw new Error("unexpected bootstrap pointer");
  for (const link of state.links) {
    const expected = import_node_path10.default.join(root2, "current", "skills", import_node_path10.default.basename(link.target));
    const existing = import_node_fs12.default.lstatSync(link.target, { throwIfNoEntry: false });
    if (existing?.isSymbolicLink() && import_node_fs12.default.readlinkSync(link.target) === expected) continue;
    if (!existing || fingerprint(link.target) !== state.fingerprints[import_node_path10.default.basename(link.target)] || (existing.isSymbolicLink() ? import_node_fs12.default.readlinkSync(link.target) : void 0) !== link.originalLink) throw new Error(`local modification during adoption: ${link.target}`);
    const prepared = import_node_fs12.default.lstatSync(link.backup, { throwIfNoEntry: false });
    if (prepared && (!prepared.isSymbolicLink() || import_node_fs12.default.readlinkSync(link.backup) !== expected)) throw new Error(`adoption backup collision: ${link.backup}`);
    if (!prepared) {
      import_node_fs12.default.mkdirSync(import_node_path10.default.dirname(link.backup), { recursive: true });
      import_node_fs12.default.symlinkSync(expected, link.backup);
    }
    await exchangeInstallation(root2, link.target, link.backup, trackWriter);
  }
  delete state.adopting;
}
var RELEASE_INTERVAL = 6048e5;
function applicableAdvisories(installed, loadedVersion) {
  return (installed.advisories ?? []).filter((advisory) => advisory.affectedVersions.includes(installed.installedVersion) || loadedVersion !== void 0 && advisory.affectedVersions.includes(loadedVersion));
}
function inspectRelease(home, loadedVersion, now) {
  const root2 = import_node_path10.default.join(import_node_fs12.default.realpathSync(home), ".local/share/knowledge-loom");
  const file = import_node_path10.default.join(root2, "state.json");
  const base = { entryPoint: import_node_path10.default.join(root2, "maintenance.cjs"), loadedVersion: loadedVersion ?? "unknown" };
  if (!import_node_fs12.default.existsSync(file)) return { ...base, status: "not-bootstrapped", installedVersion: "unknown", advisories: [] };
  const state = JSON.parse(import_node_fs12.default.readFileSync(file, "utf8"));
  const current = import_node_fs12.default.realpathSync(import_node_path10.default.join(root2, "current"));
  const installed = state;
  if (state.schema !== 1 || installed.bundle !== current || state.adopting) throw new Error("cannot verify current installation without recovery");
  if (state.pending || import_node_fs12.default.existsSync(import_node_path10.default.join(root2, "configuring"))) throw new Error("pending installation; resume authorized setup or use");
  verifyTree(root2, installed);
  const receipt = import_node_path10.default.join(root2, "runtimes.json");
  if ((state.bindingsHash || import_node_fs12.default.existsSync(receipt)) && digest(receipt) !== state.bindingsHash) throw new Error("runtime ownership changed");
  if ((import_node_fs12.default.lstatSync(base.entryPoint).mode & 511) !== 384 || import_node_fs12.default.readFileSync(base.entryPoint, "utf8") !== launcher) throw new Error("maintenance owner changed");
  verifyLinks(root2, state.links, installed);
  const checked = installed.lastCheck;
  const stale = state.checkRequested || state.recovery || state.attempt !== void 0 || checked !== void 0 && (now < checked || now - checked >= RELEASE_INTERVAL);
  return {
    ...base,
    status: "read-only",
    activation: "unverified",
    supervised: !!state.supervised,
    preparedVersion: state.prepared?.installedVersion,
    recovery: state.recovery,
    generation: import_node_path10.default.basename(current),
    skillRoot: import_node_path10.default.join(current, "skills"),
    installations: state.links,
    installedVersion: installed.installedVersion,
    installedRevision: installed.installedRevision,
    advisories: applicableAdvisories(installed, loadedVersion),
    lastCheck: checked,
    freshness: checked === void 0 ? "unknown" : stale ? "stale" : "cached"
  };
}
async function maintain(options, ports = {}) {
  return withInstallation(options, ports, (check2) => check2());
}
async function withInstallation(options, ports, work) {
  const root2 = import_node_path10.default.join(import_node_fs12.default.realpathSync(options.home), ".local", "share", "knowledge-loom");
  const unavailable = (status) => work(async () => ({
    status,
    installedVersion: "unknown",
    loadedVersion: options.loadedVersion ?? "unknown",
    entryPoint: import_node_path10.default.join(root2, "maintenance.cjs")
  }));
  if (options.command !== "bootstrap" && !import_node_fs12.default.existsSync(root2)) return unavailable("not-bootstrapped");
  import_node_fs12.default.mkdirSync(root2, { recursive: true });
  const lock = import_node_path10.default.join(root2, "lock.git");
  if (!import_node_fs12.default.existsSync(import_node_path10.default.join(lock, "HEAD")) && (0, import_node_child_process8.spawnSync)("git", ["init", "--bare", lock], { timeout: 1e4 }).status !== 0) throw new Error("cannot initialize installation lock");
  const acquired = await withVaultLock(lock, async (trackWriter) => {
    if (options.nativeSetup && !nativeIdle()) throw new Error("native clients busy or unknown");
    const exclusive = options.command === "bootstrap";
    const fd2 = exclusive ? admitWriter(root2) : void 0;
    if (exclusive && fd2 === void 0) throw new Error("active session; stop clients before setup");
    try {
      return await work(() => maintainLocked(options, ports, trackWriter), trackWriter);
    } finally {
      if (fd2 !== void 0) import_node_fs12.default.closeSync(fd2);
    }
  }, options.lockWaitMs ?? 2e3);
  if (!acquired.acquired && options.setup) throw new Error("installation busy; retry setup later");
  return acquired.acquired ? acquired.value : unavailable("busy");
}
async function maintainLocked(options, ports, trackWriter) {
  const root2 = import_node_path10.default.join(import_node_fs12.default.realpathSync(options.home), ".local", "share", "knowledge-loom");
  const entryPoint = import_node_path10.default.join(root2, "maintenance.cjs");
  const stateFile = import_node_path10.default.join(root2, "state.json");
  const result = (status, version) => ({ status, installedVersion: version, loadedVersion: options.loadedVersion ?? "unknown", entryPoint });
  if (options.command === "bootstrap" && !import_node_fs12.default.existsSync(stateFile)) {
    if (!options.source || !options.targets?.length) throw new Error("bootstrap requires source and targets");
    if ((0, import_node_child_process8.spawnSync)("python3", ["--version"], { timeout: 1e4 }).status !== 0) throw new Error("bootstrap requires Python 3 for atomic adoption");
    const version = validateBundle(options.source);
    const links = [];
    for (const directory of options.targets) {
      for (const name of SKILLS) {
        const target = import_node_path10.default.join(import_node_fs12.default.realpathSync(directory), name);
        const canonical2 = import_node_fs12.default.realpathSync(target);
        if (/[\\/](?:\.codex|\.claude)[\\/]plugins[\\/]/.test(canonical2)) throw new Error(`plugin installation requires its owner to update: ${target}`);
        if (fingerprint(target) !== fingerprint(import_node_path10.default.join(options.source, "skills", name))) throw new Error(`local modification collision: ${target}`);
        links.push({ target, backup: import_node_path10.default.join(root2, "backups", String(links.length), name), route: installationRoute(target), ...import_node_fs12.default.lstatSync(target).isSymbolicLink() ? { originalLink: import_node_fs12.default.readlinkSync(target) } : {} });
      }
    }
    import_node_fs12.default.mkdirSync(root2, { recursive: true });
    const bundle = import_node_path10.default.join(root2, "bundles", (0, import_node_crypto10.randomUUID)());
    copyBundle(options.source, bundle);
    if (!options.bootstrapRunner || digest(options.bootstrapRunner) !== digest(import_node_path10.default.join(bundle, RUNNER))) throw new Error("bootstrap runner differs from release");
    const runnerHash = probe(bundle);
    if (import_node_fs12.default.existsSync(entryPoint) && import_node_fs12.default.readFileSync(entryPoint, "utf8") !== launcher) throw new Error("external owner collision");
    if (!import_node_fs12.default.existsSync(entryPoint)) import_node_fs12.default.writeFileSync(entryPoint, launcher, { flag: "wx", mode: 384 });
    const fingerprints = skillHashes(bundle);
    const state2 = { schema: 1, supervised: !!options.supervised, tree: fingerprint(bundle), runnerHash, advisories: readAdvisories(bundle), adopting: true, links, installedVersion: version, bundle, fingerprints };
    save(stateFile, state2);
    await finishAdoption(root2, state2, trackWriter);
    save(stateFile, state2);
    return { ...result("bootstrapped", version), installations: links };
  }
  if (!import_node_fs12.default.existsSync(stateFile)) return result("not-bootstrapped", "unknown");
  const state = JSON.parse(import_node_fs12.default.readFileSync(stateFile, "utf8"));
  if (state.schema !== 1) throw new Error("unsupported installation schema");
  const binding2 = import_node_path10.default.join(root2, "runtimes.json");
  const native = options.afterStart !== void 0;
  if (options.resumeStart && (!native || !state.pending || state.nativePending !== options.afterStart)) throw new Error("no matching interrupted activation");
  function verifyNative() {
    if (!native) return;
    if (state.supervised || !state.bindingsHash || options.afterStart !== state.bindingsHash || digest(binding2) !== state.bindingsHash || options.pin !== void 0 || JSON.parse(import_node_fs12.default.readFileSync(binding2, "utf8")).native !== true || options.bootstrapRunner !== import_node_path10.default.join(options.resumeStart ? import_node_fs12.default.realpathSync(import_node_path10.default.join(root2, "current")) : state.bundle, RUNNER)) throw new Error("native authorization or generation changed");
  }
  verifyNative();
  if (options.afterSession !== void 0) {
    if (!state.supervised || state.pending || state.adopting || !state.bindingsHash || options.afterSession !== state.bindingsHash || digest(binding2) !== state.bindingsHash || options.pin !== void 0 || JSON.parse(import_node_fs12.default.readFileSync(binding2, "utf8")).automatic !== true) {
      throw new Error("session authorization changed; retry from a new session");
    }
  }
  const pointerPath = import_node_path10.default.join(root2, "current");
  const verifyOwner = (active, executing = true) => {
    ports.checkScope?.();
    verifyTree(root2, active);
    if (!import_node_fs12.default.lstatSync(entryPoint).isFile() || (import_node_fs12.default.lstatSync(entryPoint).mode & 511) !== 384 || import_node_fs12.default.readFileSync(entryPoint, "utf8") !== launcher || import_node_fs12.default.realpathSync(pointerPath) !== active.bundle || digest(import_node_path10.default.join(active.bundle, RUNNER)) !== active.runnerHash || executing && ports.executable && !ports.executable.equals(import_node_fs12.default.readFileSync(import_node_path10.default.join(active.bundle, RUNNER)))) {
      throw new Error("external maintenance owner differs; complete setup before updating skills");
    }
    verifyLinks(root2, state.links, active);
    if (!options.setup && (state.bindingsHash || import_node_fs12.default.existsSync(binding2))) {
      if (digest(binding2) !== state.bindingsHash) throw new Error("runtime ownership changed; repeat setup");
      probe(active.bundle, options.home);
    }
  };
  if (!options.setup && import_node_fs12.default.existsSync(import_node_path10.default.join(root2, "configuring"))) throw new Error("incomplete setup; resume from verified release");
  if (options.command === "use" && ports.executable && import_node_fs12.default.readFileSync(entryPoint, "utf8") !== launcher) throw new Error("external owner differs; complete setup");
  if (options.afterSession !== void 0 && options.bootstrapRunner !== import_node_path10.default.join(state.bundle, RUNNER)) {
    const completed = state.completedExit;
    if (!completed || completed.to !== state.bundle || options.bootstrapRunner !== import_node_path10.default.join(completed.from, RUNNER) || !state.installedRevision || state.attempt !== void 0 || state.recovery || state.prepared || state.checkRequested) {
      throw new Error("session generation changed without a matching completed update; inspect status");
    }
    verifyOwner(state, false);
    return { ...result("already-updated", state.installedVersion), activation: "unverified", installedRevision: state.installedRevision };
  }
  let recovered = false;
  if (state.adopting && options.command === "use") throw new Error("complete adoption with bootstrap or setup");
  if (state.adopting) {
    await finishAdoption(root2, state, trackWriter);
    save(stateFile, state);
    recovered = true;
  }
  if (state.pending) {
    const fd2 = options.command === "bootstrap" ? void 0 : admitWriter(root2);
    if (options.command !== "bootstrap" && fd2 === void 0) return result("busy", state.installedVersion);
    try {
      if (native && !state.nativePending) throw new Error("unrecognized interrupted activation");
      if (state.nativePending) {
        if (state.nativePending !== state.bindingsHash || digest(binding2) !== state.nativePending || JSON.parse(import_node_fs12.default.readFileSync(binding2, "utf8")).native !== true || !sameSkills(state, state.pending))
          throw new Error("interrupted native authorization changed");
        verifyTree(root2, state);
        verifyTree(root2, state.pending);
        preserveDirectories(state.bundle, state.pending.bundle);
        for (const generation of [state, state.pending]) {
          if (probe(generation.bundle, options.home) !== generation.runnerHash) throw new Error("interrupted runner changed");
        }
        verifyNative();
      }
      const current = import_node_fs12.default.realpathSync(import_node_path10.default.join(root2, "current"));
      if (current === state.pending.bundle) {
        verifyOwner(state.pending);
        if (!state.pending.installedRevision) {
          delete state.installedRevision;
          delete state.lastCheck;
        }
        Object.assign(state, state.pending);
        delete state.recovery;
        delete state.checkRequested;
      } else if (current !== state.bundle) throw new Error("unrecognized current bundle; recovery requires inspection");
      else if (state.runnerHash) {
        verifyOwner(state);
        verifyTree(root2, state.pending);
        state.prepared = state.pending;
      }
      delete state.pending;
      delete state.nativePending;
      delete state.attempt;
      save(stateFile, state);
      recovered = true;
      if (options.resumeStart) return result("recovered", state.installedVersion);
    } finally {
      if (fd2 !== void 0) import_node_fs12.default.closeSync(fd2);
    }
  }
  if (state.attempt !== void 0) {
    state.recovery = { attempts: 1, retryAt: (ports.now ?? Date.now)() + 6e4, error: "interrupted release check or staging; previous bundle retained" };
    delete state.attempt;
    save(stateFile, state);
    recovered = true;
  }
  const legacyPatch = options.setup && options.migrate && state.installedVersion === "0.12.0" && state.runnerHash === "a67dde74a462c110816347eeba9088c57361bd2d69db4fa5dac064fa0e5c8a17" && options.source && validateBundle(options.source) === "0.12.3";
  const protocolUpgrade = options.setup && options.migrate && options.nativeSetup && state.installedVersion === "0.12.3" && state.runnerHash === "c4ce5f223312db9e07e66753b0b37971342cebb7f8c344a7b284ca5b3b4d96f2" && options.source && validateBundle(options.source) === "0.13.0";
  if (options.command === "bootstrap" && state.runnerHash) {
    if (options.setup && options.bootstrapRunner && digest(options.bootstrapRunner) !== state.runnerHash && !legacyPatch && !protocolUpgrade) throw new Error("run setup from the installed release");
    verifyTree(root2, state);
    verifyLinks(root2, state.links, state);
    if (import_node_fs12.default.realpathSync(pointerPath) !== state.bundle || import_node_fs12.default.readFileSync(entryPoint, "utf8") !== launcher && !(legacyPatch && digest(entryPoint) === previousLauncher)) throw new Error("installation changed before setup");
  }
  if (options.command === "bootstrap" && options.targets?.length) {
    const added = [];
    for (const directory of options.targets) for (const name of SKILLS) {
      const target = import_node_path10.default.join(import_node_fs12.default.realpathSync(directory), name);
      if (state.links.some((link) => link.target === target)) continue;
      if (/[\\/](?:\.codex|\.claude)[\\/]plugins[\\/]/.test(import_node_fs12.default.realpathSync(target))) throw new Error(`plugin installation requires its owner to update: ${target}`);
      if (fingerprint(target) !== state.fingerprints[name]) throw new Error(`local modification collision: ${target}`);
      added.push({ target, backup: import_node_path10.default.join(root2, "backups", String(state.links.length + added.length), name), route: installationRoute(target), ...import_node_fs12.default.lstatSync(target).isSymbolicLink() ? { originalLink: import_node_fs12.default.readlinkSync(target) } : {} });
    }
    if (added.length) {
      state.links.push(...added);
      state.adopting = true;
      save(stateFile, state);
      await finishAdoption(root2, state, trackWriter);
      save(stateFile, state);
    }
  }
  if (options.setup && options.source && (!state.runnerHash || legacyPatch || protocolUpgrade)) {
    if (state.pin && state.pin !== validateBundle(options.source)) throw new Error("existing release pin prevents migration");
    if (import_node_fs12.default.realpathSync(pointerPath) !== state.bundle) throw new Error("unexpected current bundle");
    verifyLinks(root2, state.links, state);
    const staged = import_node_path10.default.join(root2, "bundles", (0, import_node_crypto10.randomUUID)());
    import_node_fs12.default.mkdirSync(staged);
    const created = import_node_fs12.default.lstatSync(staged);
    copyBundle(options.source, staged);
    if (!options.bootstrapRunner || digest(options.bootstrapRunner) !== digest(import_node_path10.default.join(staged, RUNNER))) throw new Error("setup runner differs from source");
    const runnerHash = probe(staged);
    const candidate = { tree: fingerprint(staged), runnerHash, advisories: [...state.advisories ?? [], ...readAdvisories(staged)], bundle: staged, installedVersion: validateBundle(staged), fingerprints: skillHashes(staged) };
    if (protocolUpgrade && (candidate.installedVersion !== "0.13.0" || fingerprint(import_node_path10.default.join(state.bundle, "skills")) !== "5d22f5e2fd672df39d3f01c4cf8ce09e04e43135bab0f96acca55bac5e7b4ae3" || fingerprint(import_node_path10.default.join(staged, "skills")) !== "36d4f3495acff8406f9e8f7947d8cc9ebd36cee98c5b4065f6e45230cba73b3f")) {
      throw new Error("unexpected skill tree for protocol upgrade");
    }
    if (legacyPatch && !sameSkills(candidate, state)) throw new Error("legacy recovery requires identical skills");
    preserveDirectories(state.bundle, staged);
    if (options.nativeSetup && !nativeIdle()) {
      const observed = import_node_fs12.default.lstatSync(staged);
      if (observed.dev !== created.dev || observed.ino !== created.ino || fingerprint(staged) !== candidate.tree || import_node_fs12.default.realpathSync(pointerPath) !== state.bundle) throw new Error("staging changed; preserve for inspection");
      import_node_fs12.default.rmSync(staged, { recursive: true });
      throw new Error("native clients busy or unknown");
    }
    delete state.prepared;
    delete state.recovery;
    const prepared = import_node_path10.default.join(root2, (0, import_node_crypto10.randomUUID)());
    if (import_node_fs12.default.readFileSync(entryPoint, "utf8") !== launcher) {
      const legacy = legacyPatch ? previousLauncher : "cdb4710b526c45736ba58756e65a6792a4d5adde1e9c3732b050290860b1c981";
      if (digest(entryPoint) !== legacy) throw new Error("unknown maintenance owner; preserve it and inspect before migration");
      import_node_fs12.default.writeFileSync(prepared, launcher, { mode: 384 });
      await exchangeInstallation(root2, entryPoint, prepared, trackWriter);
      if (digest(prepared) !== legacy) throw new Error("entry changed during migration; preserved at " + prepared);
    }
    state.pending = candidate;
    save(stateFile, state);
    preserveDirectories(state.bundle, staged);
    switchBundle(root2, staged);
    verifyOwner(state.pending, false);
    Object.assign(state, state.pending);
    delete state.pending;
    delete state.installedRevision;
    state.checkRequested = true;
    save(stateFile, state);
  }
  const report = (status) => {
    const installed = state.pending && import_node_fs12.default.realpathSync(import_node_path10.default.join(root2, "current")) === state.pending.bundle ? state.pending : state;
    return {
      ...result(status, installed.installedVersion),
      activation: "unverified",
      ...state.prepared ? { preparedVersion: state.prepared.installedVersion, waitingForIdle: native && status === "prepared", instruction: native ? "Waiting for native clients and readers to become idle." : "Close supervised sessions and retry use. If supervision is unknown, preview setup --supervised first." } : {},
      installations: state.links,
      advisories: applicableAdvisories(installed, options.loadedVersion),
      ...installed.installedRevision ? { installedRevision: installed.installedRevision } : {},
      ...state.lastCheck !== void 0 ? { lastCheck: state.lastCheck } : {},
      ...state.recovery ? { recovery: state.recovery } : {}
    };
  };
  if (options.command === "status" || options.command === "bootstrap") return report(recovered ? "recovered" : "ready");
  const now = (ports.now ?? Date.now)();
  if (options.pin !== void 0 && options.pin !== (state.pin ?? "none")) {
    if (!isStableVersion(options.pin) && options.pin !== "none") throw new Error("pin must be a stable version or none");
    if (options.pin === "none") delete state.pin;
    else state.pin = options.pin;
    state.checkRequested = true;
    delete state.prepared;
    save(stateFile, state);
  }
  function activate(candidate) {
    verifyTree(root2, candidate);
    if (ports.deferActivation || !state.supervised && !native) return report("prepared");
    if (native) {
      verifyNative();
      if (!sameSkills(candidate, state) || candidate.installedVersion.split(".").slice(0, 2).join(".") !== state.installedVersion.split(".").slice(0, 2).join(".")) {
        return { ...report("prepared"), waitingForIdle: false, instruction: "Discovery files or release series changed. Explicit migration required." };
      }
      if (!nativeIdle()) return report("prepared");
    }
    const fd2 = admitWriter(root2);
    if (fd2 === void 0) return report("prepared");
    try {
      verifyOwner(state);
      verifyTree(root2, candidate);
      if (probe(candidate.bundle, state.bindingsHash ? options.home : void 0) !== candidate.runnerHash) throw new Error("candidate changed");
      preserveDirectories(state.bundle, candidate.bundle);
      state.pending = candidate;
      if (native) state.nativePending = options.afterStart;
      delete state.prepared;
      save(stateFile, state);
      verifyOwner(state);
      verifyTree(root2, candidate);
      verifyNative();
      if (native && !nativeIdle()) {
        state.prepared = candidate;
        delete state.pending;
        delete state.nativePending;
        save(stateFile, state);
        return report("prepared");
      }
      preserveDirectories(state.bundle, candidate.bundle);
      verifyNative();
      switchBundle(root2, candidate.bundle);
      verifyOwner(candidate, false);
      if (options.afterSession !== void 0) state.completedExit = { from: state.bundle, to: candidate.bundle };
      else delete state.completedExit;
      Object.assign(state, candidate);
      delete state.pending;
      delete state.nativePending;
      delete state.recovery;
      delete state.checkRequested;
      save(stateFile, state);
      return report("updated");
    } finally {
      import_node_fs12.default.closeSync(fd2);
    }
  }
  let pause = true;
  try {
    verifyOwner(state);
    if (state.recovery && now < state.recovery.retryAt) {
      const waiting = report("backoff");
      if (state.recovery.paused) delete waiting.advisories;
      return waiting;
    }
    if (state.prepared && now >= (state.prepared.lastCheck ?? 0) && now - (state.prepared.lastCheck ?? 0) < RELEASE_INTERVAL) return activate(state.prepared);
    delete state.prepared;
    if (!state.checkRequested && state.lastCheck !== void 0 && now - state.lastCheck < RELEASE_INTERVAL) return report("not-due");
    state.attempt = now;
    save(stateFile, state);
    pause = false;
    const grant = state.bindingsHash && JSON.parse(import_node_fs12.default.readFileSync(binding2, "utf8")).github;
    if (state.bindingsHash && digest(binding2) !== state.bindingsHash) throw new Error("runtime ownership changed");
    const releases = ports.releases ?? new GitHubReleases(options.home, grant !== void 0 && grant === githubGrant(root2));
    const stable = (await releases.list()).filter((release) => release.published && !release.prerelease && isStableVersion(release.version));
    let selected = state.pin ? stable.find((release) => release.version === state.pin) : stable.sort((a, b) => compareVersions(b.version, a.version))[0];
    if (!selected) throw new Error("no matching published stable release");
    if (releases.resolve) selected = await releases.resolve(selected);
    if (!/^[a-f0-9]{40}$/.test(selected.revision)) throw new Error("release must resolve to a specific revision");
    const staged = import_node_path10.default.join(root2, "bundles", (0, import_node_crypto10.randomUUID)());
    import_node_fs12.default.mkdirSync(staged, { recursive: true });
    await releases.stage(selected, staged);
    pause = true;
    if (validateBundle(staged) !== selected.version) throw new Error("release version mismatch");
    const advisories = readAdvisories(staged);
    const tree = fingerprint(staged);
    const runnerHash = probe(staged, state.bindingsHash ? options.home : void 0);
    if (fingerprint(staged) !== tree) throw new Error("candidate changed during probe");
    verifyOwner(state);
    if (selected.version === state.installedVersion || !state.pin && compareVersions(selected.version, state.installedVersion) < 0) {
      const sameBundle = selected.version === state.installedVersion && runnerHash === state.runnerHash && SKILLS.every((name) => fingerprint(import_node_path10.default.join(staged, "skills", name)) === fingerprint(import_node_path10.default.join(state.bundle, "skills", name)));
      if (selected.version === state.installedVersion && !sameBundle) throw new Error("release integrity mismatch at installed version");
      import_node_fs12.default.rmSync(staged, { recursive: true, force: true });
      state.advisories = advisories;
      if (sameBundle) state.installedRevision = selected.revision;
      delete state.attempt;
      delete state.recovery;
      delete state.checkRequested;
      state.lastCheck = (ports.now ?? Date.now)();
      save(stateFile, state);
      return report("current");
    }
    state.advisories = [...advisories, ...(state.advisories ?? []).filter((item) => !advisories.some((known) => known.id === item.id))];
    state.prepared = { tree, runnerHash, advisories, bundle: staged, installedVersion: selected.version, installedRevision: selected.revision, fingerprints: skillHashes(staged), lastCheck: (ports.now ?? Date.now)() };
    delete state.attempt;
    save(stateFile, state);
    return activate(state.prepared);
  } catch (error) {
    delete state.attempt;
    const attempts = Math.min((state.recovery?.attempts ?? 0) + 1, 10);
    state.recovery = { attempts, retryAt: now + Math.min(6e4 * 2 ** (attempts - 1), 216e5), error: error instanceof Error ? error.message : String(error) };
    state.recovery.paused = pause || /integrity|unsafe|missing release|incomplete release/.test(state.recovery.error);
    save(stateFile, state);
    const failure = report("failed");
    if (state.recovery.paused) delete failure.advisories;
    return failure;
  }
}

// src/knowledge-loom/remote-failure.ts
function classifyFailure(error) {
  return /authentication failed|permission denied|could not read Username|could not read Password/i.test(error) ? "authentication" : "transport";
}

// src/knowledge-loom/sync.ts
var import_node_child_process11 = require("node:child_process");
var import_node_crypto12 = require("node:crypto");
var import_node_fs16 = __toESM(require("node:fs"), 1);
var import_node_os6 = __toESM(require("node:os"), 1);
var import_node_path14 = __toESM(require("node:path"), 1);

// src/knowledge-loom/access.ts
var import_node_child_process9 = require("node:child_process");
var import_node_crypto11 = require("node:crypto");
var import_node_fs13 = __toESM(require("node:fs"), 1);
var import_node_os5 = __toESM(require("node:os"), 1);
var import_node_path11 = __toESM(require("node:path"), 1);
var DAY = 864e5;
var RETRY = 3e5;
function ancestor(root2, older, newer) {
  const result = (0, import_node_child_process9.spawnSync)("git", ["-C", root2, "merge-base", "--is-ancestor", older, newer], { env: localGitEnvironment(), timeout: 1e4 });
  if (result.status !== 0 && result.status !== 1) throw new Error("could not compare Git history");
  return result.status === 0;
}
function git(root2, ...args) {
  const result = (0, import_node_child_process9.spawnSync)("git", ["-C", root2, ...args], { encoding: "utf8", timeout: 1e4 });
  if (result.status !== 0) throw new Error(`Git ${args[0]} failed`);
  return result.stdout.trim();
}
function upstreamProblem(root2, remote, branch) {
  try {
    if (canonicalPath(git(root2, "rev-parse", "--show-toplevel")) !== root2) return "automatic access requires a vault at its Git checkout root";
    git(root2, "check-ref-format", `refs/heads/${branch}`);
    const local = git(root2, "symbolic-ref", "--quiet", "--short", "HEAD");
    if (git(root2, "config", "--get", `branch.${local}.remote`) !== remote || git(root2, "config", "--get", `branch.${local}.merge`) !== `refs/heads/${branch}`) return "current branch upstream differs from authorized inbound remote/branch";
    git(root2, "remote", "get-url", "--", remote);
    git(root2, "rev-parse", "--verify", "HEAD");
    return null;
  } catch {
    return "Git repository, remote, branch or upstream is unavailable; configure the authorized upstream before retrying";
  }
}
function operationInProgress(root2) {
  return ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-merge", "rebase-apply", "sequencer", "index.lock"].some((name) => import_node_fs13.default.existsSync(import_node_path11.default.resolve(root2, git(root2, "rev-parse", "--git-path", name))));
}
async function accessVault(vault, { stateDir, now = Date.now, statusOnly = false, governance }) {
  validateAuthority(vault);
  const base = { schema_version: 1, root: vault.root };
  const sync = isUnknownRecord(vault.contract.sync) ? vault.contract.sync : {};
  const inbound = isUnknownRecord(sync.inbound) ? sync.inbound : {};
  if (inbound.mode !== "fast-forward") return { ...base, status: "not-enabled" };
  if (typeof inbound.remote !== "string" || typeof inbound.branch !== "string") throw new Error("inbound requires remote and branch");
  const { remote, branch } = inbound;
  const problem = upstreamProblem(vault.root, remote, branch);
  if (problem) return { ...base, status: "unavailable", reason: problem };
  try {
    if (statusOnly) return await refresh(vault, remote, branch, stateDir, now, true);
    const locked = await withVaultLock(vault.root, async (trackWriter) => {
      const current = loadVault(vault.root);
      requireGovernance(current, "access", governance);
      return refresh(current, remote, branch, stateDir, now, false, trackWriter, governance);
    });
    return locked.acquired ? locked.value : { ...base, status: "busy", reason: "another task owns the vault mutation lock; local work is preserved" };
  } catch (error) {
    if (error instanceof ContractError) throw error;
    return { ...base, status: "unavailable", reason: "access could not complete; inspect repository and observation-state permissions before retrying" };
  }
}
async function refresh(vault, remote, branch, stateDir, now, statusOnly, trackWriter, governance) {
  const base = { schema_version: 1, root: vault.root };
  const currentVault = loadVault(vault.root);
  validateAuthority(currentVault);
  if (JSON.stringify(currentVault.contract.sync) !== JSON.stringify(vault.contract.sync)) return { ...base, status: "unavailable", reason: "inbound authority changed while waiting; reread the contract before retrying" };
  const problem = upstreamProblem(vault.root, remote, branch);
  if (problem) return { ...base, status: "unavailable", reason: problem };
  const url = git(vault.root, "remote", "get-url", "--", remote);
  const localBranch = git(vault.root, "symbolic-ref", "--short", "HEAD");
  const key = (0, import_node_crypto11.createHash)("sha256").update(JSON.stringify([vault.root, localBranch, remote, url, branch])).digest("hex");
  const directory = canonicalPath(stateDir ?? import_node_path11.default.join(import_node_os5.default.homedir(), ".local", "state", "knowledge-loom"));
  const common = canonicalPath(git(vault.root, "rev-parse", "--path-format=absolute", "--git-common-dir"));
  if (isWithin(vault.root, directory) || isWithin(common, directory)) throw new ContractError("operational state must stay outside the vault and its Git directory");
  const file = import_node_path11.default.join(directory, `${key}.json`);
  const ref = `refs/knowledge-loom/observations/${key}`;
  let previous = null;
  try {
    const stat = import_node_fs13.default.lstatSync(file, { throwIfNoEntry: false });
    if (stat && (!stat.isFile() || stat.size > 16384)) throw new Error("invalid observation file");
    if (stat) {
      previous = JSON.parse(import_node_fs13.default.readFileSync(file, "utf8"));
      if (!isUnknownRecord(previous) || previous.schema_version !== 1) throw new Error("invalid observation format");
      for (const field of ["checked_at", "attempted_at", "retry_at"]) {
        const value = previous[field];
        if (value !== void 0 && (typeof value !== "number" || !Number.isFinite(value) || value < 0)) throw new Error("invalid observation time");
      }
      if (previous.remote_revision !== void 0 && (typeof previous.remote_revision !== "string" || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(previous.remote_revision))) throw new Error("invalid observation revision");
    }
  } catch {
    return { ...base, status: "unavailable", reason: "observation file is unreadable or invalid; preserve it for inspection and retry with a repaired state directory", state_file: file };
  }
  const observed = isUnknownRecord(previous) ? previous : {};
  const time = now();
  if (statusOnly && typeof observed.retry_at === "number") return { ...base, status: "unavailable", check: "read-only", observed };
  if (statusOnly && typeof observed.remote_revision !== "string") return { ...base, status: "unverified", check: "read-only", observed };
  if (typeof observed.retry_at === "number" && time < observed.retry_at && typeof observed.attempted_at === "number" && time >= observed.attempted_at) {
    return { ...base, status: "unavailable", check: statusOnly ? "read-only" : "backoff", observed };
  }
  const cached = typeof observed.checked_at === "number" && time >= observed.checked_at && time - observed.checked_at < DAY;
  if (!cached && !statusOnly) {
    let remoteError = "";
    try {
      if (!trackWriter) throw new Error("remote observation requires a mutation lock");
      const code = await runLockedProcess(vault.root, "git", ["fetch", "--no-tags", "--no-recurse-submodules", "--no-write-fetch-head", "--refmap=", "--", remote, `+refs/heads/${branch}:${ref}`], trackWriter, {
        timeoutMs: 3e4,
        env: { ...process.env, GIT_TERMINAL_PROMPT: "0", LC_ALL: "C" },
        stderr: { write(value) {
          remoteError = (remoteError + value).slice(0, 65536);
        } }
      });
      if (code !== 0) throw new Error("remote fetch failed");
    } catch {
      previous = { ...observed, schema_version: 1, attempted_at: time, retry_at: time + RETRY, failure: classifyFailure(remoteError) };
      atomicWriteText(file, `${JSON.stringify(previous)}
`);
      return { ...base, status: "unavailable", check: "failed", observed: previous, reason: "remote fetch failed; local work remains available" };
    }
    const revision2 = git(vault.root, "rev-parse", "--verify", ref);
    const rewritten = typeof observed.remote_revision === "string" && !ancestor(vault.root, observed.remote_revision, revision2);
    previous = { schema_version: 1, attempted_at: time, checked_at: now(), remote_revision: revision2, recovery_required: observed.recovery_required === true || rewritten };
    atomicWriteText(file, `${JSON.stringify(previous)}
`);
  }
  if (isUnknownRecord(previous) && previous.recovery_required === true) return { ...base, status: "recovery-required", check: statusOnly ? "read-only" : cached ? "cached" : "performed", observed: previous, reason: "upstream history changed; reconcile explicitly before resuming automatic integration" };
  const latest = loadVault(vault.root);
  validateAuthority(latest);
  if (git(vault.root, "symbolic-ref", "--short", "HEAD") !== localBranch || git(vault.root, "remote", "get-url", "--", remote) !== url || upstreamProblem(vault.root, remote, branch) || JSON.stringify(latest.contract.sync) !== JSON.stringify(currentVault.contract.sync)) {
    return { ...base, status: "unavailable", reason: "checkout or inbound authority changed during observation; retry access on the intended branch", observed: previous };
  }
  const head = git(vault.root, "rev-parse", "HEAD");
  const revision = isUnknownRecord(previous) && typeof previous.remote_revision === "string" ? previous.remote_revision : "";
  if (!revision) return { ...base, status: "unverified", check: statusOnly ? "read-only" : "cached", observed: previous };
  let status = "current";
  if (head !== revision) {
    if (ancestor(vault.root, revision, head)) status = "ahead";
    else if (!ancestor(vault.root, head, revision)) status = "diverged";
    else if (statusOnly || operationInProgress(vault.root) || git(vault.root, "status", "--porcelain", "--untracked-files=all")) status = "behind";
    else {
      if (governance) requireGovernance(latest, "access", governance);
      try {
        git(vault.root, "-c", `core.hooksPath=${import_node_os5.default.devNull}`, "merge", "--ff-only", "--no-overwrite-ignore", revision);
        status = "integrated";
      } catch {
        status = "behind";
      }
      if (status === "integrated") validateAuthority(loadVault(vault.root));
    }
  }
  const localRevision = git(vault.root, "rev-parse", "HEAD");
  if (!statusOnly && isUnknownRecord(previous)) {
    const updated = { ...previous, integration_status: status, local_revision: localRevision };
    if (JSON.stringify(updated) !== JSON.stringify(previous)) atomicWriteText(file, `${JSON.stringify(updated)}
`);
    previous = updated;
  }
  return { ...base, ...statusOnly ? { freshness: cached ? "cached" : "stale" } : {}, status, check: statusOnly ? "read-only" : cached ? "cached" : "performed", observed: previous, head: localRevision, state_file: file };
}

// src/knowledge-loom/audit.ts
var import_node_fs15 = __toESM(require("node:fs"), 1);
var import_node_path13 = __toESM(require("node:path"), 1);

// src/knowledge-loom/content-checks.ts
var import_node_child_process10 = require("node:child_process");
var import_node_path12 = __toESM(require("node:path"), 1);
var VALIDATION_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
var ALLOWED_SEVERITIES = /* @__PURE__ */ new Set(["error", "warning", "info"]);
var STATUS_EXIT_CODES = { pass: 0, fail: 1, error: 2 };
var ADAPTER_TIMEOUT_MS = 3e4;
var ADAPTER_MAX_BUFFER = 1024 * 1024;
function asCodedError(error) {
  return error instanceof Error ? error : new Error(String(error));
}
function adapterFinding(adapterId, code, message, findingPath = null) {
  return {
    ...finding("error", `content-check.${code}`, message, findingPath),
    source: adapterId ? `content-check:${adapterId}` : "content-check"
  };
}
function passedFinding(adapterId, validationDate) {
  return {
    severity: "info",
    code: `content-check.${adapterId}.passed`,
    message: `content check passed (${validationDate})`,
    path: null,
    source: `content-check:${adapterId}`,
    validationDate
  };
}
function validValidationDate(value) {
  if (typeof value !== "string" || !VALIDATION_DATE_RE.test(value)) return false;
  const parsed = /* @__PURE__ */ new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}
function adapterConfiguration(registry, adapterId) {
  const adapters = registry.content_check_adapters;
  if (!adapters || typeof adapters !== "object" || Array.isArray(adapters)) return null;
  return adapters[adapterId] ?? null;
}
function parseConfiguration(adapterId, configuration2) {
  if (!configuration2) {
    return { ok: false, error: adapterFinding(
      adapterId,
      "adapter-missing",
      `content check adapter \`${adapterId}\` is not configured in the local registry`
    ) };
  }
  if (!isUnknownRecord(configuration2)) {
    return { ok: false, error: adapterFinding(
      adapterId,
      "adapter-config",
      `content check adapter \`${adapterId}\` must be a mapping`
    ) };
  }
  if (typeof configuration2.executable !== "string" || !configuration2.executable.trim()) {
    return { ok: false, error: adapterFinding(
      adapterId,
      "adapter-config",
      `content check adapter \`${adapterId}\` requires a non-empty \`executable\``
    ) };
  }
  if (!Array.isArray(configuration2.arguments) || configuration2.arguments.some((value) => typeof value !== "string")) {
    return { ok: false, error: adapterFinding(
      adapterId,
      "adapter-config",
      `content check adapter \`${adapterId}\` requires a string \`arguments\` list`
    ) };
  }
  const arguments_ = configuration2.arguments.filter((value) => typeof value === "string");
  for (const value of [configuration2.executable, ...arguments_]) {
    const placeholders = value.match(/\{[^}]+\}/g) ?? [];
    if (placeholders.some((placeholder) => placeholder !== "{vault_root}")) {
      return { ok: false, error: adapterFinding(
        adapterId,
        "adapter-config",
        `content check adapter \`${adapterId}\` uses an unsupported placeholder`
      ) };
    }
  }
  return { ok: true, value: { executable: configuration2.executable, arguments: arguments_ } };
}
function isContentCheckStatus(value) {
  return typeof value === "string" && Object.hasOwn(STATUS_EXIT_CODES, value);
}
function isFindingSeverity(value) {
  return typeof value === "string" && ALLOWED_SEVERITIES.has(value);
}
function normalizedResult(adapterId, result, vaultRoot) {
  const invalid = (message, code = "output") => ({
    ok: false,
    error: adapterFinding(adapterId, code, message)
  });
  if (!isUnknownRecord(result)) {
    return invalid("content checker output must be a JSON object");
  }
  if (!isContentCheckStatus(result.status)) {
    return invalid("content checker returned an unsupported status");
  }
  if (typeof result.root !== "string") {
    return invalid("content checker output requires `root`");
  }
  if (!import_node_path12.default.isAbsolute(result.root) || result.root !== canonicalPath(vaultRoot)) {
    return invalid("content checker root does not match the selected vault", "root");
  }
  if (!validValidationDate(result.validationDate)) {
    return invalid("content checker output requires `validationDate` in YYYY-MM-DD form");
  }
  if (!Array.isArray(result.findings)) {
    return invalid("content checker output requires a `findings` list");
  }
  const findings = [];
  for (const item of result.findings) {
    if (!isUnknownRecord(item) || !isFindingSeverity(item.severity) || typeof item.code !== "string" || !item.code.trim() || typeof item.message !== "string" || !item.message.trim() || !Object.hasOwn(item, "path") || item.path !== null && (typeof item.path !== "string" || !isVaultRelativePath(item.path) || !resolveVaultPath(vaultRoot, item.path)) || item.line !== void 0 && (typeof item.line !== "number" || !Number.isInteger(item.line) || item.line < 1)) {
      return invalid("content checker returned an invalid finding");
    }
    const normalizedPath = item.path === null ? null : item.path;
    const normalized = {
      severity: item.severity,
      code: `content-check.${adapterId}.${item.code}`,
      message: item.message,
      path: normalizedPath,
      source: `content-check:${adapterId}`,
      validationDate: result.validationDate
    };
    if (typeof item.line === "number") normalized.line = item.line;
    findings.push(normalized);
  }
  const hasError = findings.some((item) => item.severity === "error");
  if (result.status === "pass" && hasError || result.status !== "pass" && !hasError) {
    return invalid("content checker status is inconsistent with its findings");
  }
  return { ok: true, status: result.status, validationDate: result.validationDate, findings };
}
function killProcessTree(child) {
  if (!child.pid) return;
  if (process.platform === "win32") {
    const killer = (0, import_node_child_process10.spawn)("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true
    });
    killer.once("error", () => {
      try {
        child.kill("SIGKILL");
      } catch {
      }
    });
    killer.unref();
    return;
  }
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    try {
      child.kill("SIGKILL");
    } catch {
    }
  }
}
function executeAdapter(executable, arguments_, { cwd, timeoutMs }) {
  return new Promise((resolve) => {
    let child;
    try {
      child = (0, import_node_child_process10.spawn)(executable, arguments_, {
        cwd,
        env: localGitEnvironment(),
        shell: false,
        detached: process.platform !== "win32",
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true
      });
    } catch (error) {
      resolve({ ok: false, error: asCodedError(error) });
      return;
    }
    let settled = false;
    let timer;
    let stdout = "";
    let outputBytes = 0;
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (timer !== void 0) clearTimeout(timer);
      resolve(result);
    };
    const terminate = (error) => {
      killProcessTree(child);
      child.stdout.destroy();
      child.stderr.destroy();
      finish({ ok: false, error });
    };
    const collect = (chunk, { capture = false } = {}) => {
      outputBytes += Buffer.byteLength(chunk, "utf8");
      if (outputBytes > ADAPTER_MAX_BUFFER) {
        const error = new Error("output exceeded the 1 MiB limit");
        error.code = "ENOBUFS";
        terminate(error);
        return;
      }
      if (capture) stdout += chunk;
    };
    child.once("error", (error) => finish({ ok: false, error: asCodedError(error) }));
    child.stdout.on("data", (chunk) => collect(chunk, { capture: true }));
    child.stderr.on("data", (chunk) => collect(chunk));
    child.once("close", (status, signal) => finish({ ok: true, stdout, status, signal }));
    timer = setTimeout(() => {
      const error = new Error("timed out");
      error.code = "ETIMEDOUT";
      terminate(error);
    }, timeoutMs);
  });
}
async function runDeclaredContentCheck(vault, {
  registryPath: registryPath2,
  timeoutMs = ADAPTER_TIMEOUT_MS
} = {}) {
  const contentChecks = isUnknownRecord(vault.contract.content_checks) ? vault.contract.content_checks : {};
  const adapterId = contentChecks.adapter;
  if (typeof adapterId !== "string" || !KEBAB_CASE_ID_RE.test(adapterId)) return [];
  let registry;
  try {
    registry = loadRegistry(registryPath2);
  } catch (error) {
    return [
      adapterFinding(
        adapterId,
        "registry",
        `cannot load the local adapter registry: ${errorMessage(error)}`
      )
    ];
  }
  const parsedConfiguration = parseConfiguration(adapterId, adapterConfiguration(registry, adapterId));
  if (!parsedConfiguration.ok) return [parsedConfiguration.error];
  const configuration2 = parsedConfiguration.value;
  const substitute = (value) => value.replaceAll("{vault_root}", vault.root);
  const completed = await executeAdapter(
    substitute(configuration2.executable),
    configuration2.arguments.map(substitute),
    {
      cwd: vault.root,
      timeoutMs
    }
  );
  if (!completed.ok) {
    const reason = completed.error.code === "ETIMEDOUT" ? "timed out" : completed.error.code === "ENOBUFS" ? "exceeded the 1 MiB output limit" : `could not start: ${completed.error.message}`;
    return [
      adapterFinding(
        adapterId,
        "execution",
        `content check adapter \`${adapterId}\` ${reason}`
      )
    ];
  }
  if (completed.signal) {
    return [
      adapterFinding(
        adapterId,
        "execution",
        `content check adapter \`${adapterId}\` ended with signal ${completed.signal}`
      )
    ];
  }
  let result;
  try {
    result = JSON.parse(completed.stdout);
  } catch {
    return [
      adapterFinding(
        adapterId,
        "output",
        `content check adapter \`${adapterId}\` did not return valid JSON`
      )
    ];
  }
  const normalized = normalizedResult(adapterId, result, vault.root);
  if (!normalized.ok) return [normalized.error];
  if (completed.status !== STATUS_EXIT_CODES[normalized.status]) {
    return [
      adapterFinding(
        adapterId,
        "exit-status",
        `content check adapter \`${adapterId}\` exit status does not match its result`
      )
    ];
  }
  return normalized.status === "pass" ? [passedFinding(adapterId, normalized.validationDate), ...normalized.findings] : normalized.findings;
}

// src/knowledge-loom/focus.ts
var import_node_fs14 = __toESM(require("node:fs"), 1);
var HEADING_RE = /^(#{2,3})\s+(.+?)\s*$/;
function activeItems(text, sectionName) {
  let inSection = false;
  const items = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(HEADING_RE);
    if (!match) continue;
    const [, level, title] = match;
    if (!level || !title) continue;
    if (level === "##") {
      inSection = title.trim().toLocaleLowerCase() === sectionName.trim().toLocaleLowerCase();
    } else if (inSection) {
      items.push(title.trim());
    }
  }
  return items;
}
function parseFocusView(value) {
  if (!isUnknownRecord(value) || typeof value.path !== "string") return null;
  const activeSection = value.active_section ?? void 0;
  if (activeSection !== void 0 && typeof activeSection !== "string") return null;
  const maxTop = value.max_top ?? 3;
  const maxActive = value.max_active ?? maxTop;
  if (typeof maxTop !== "number" || typeof maxActive !== "number" || !Number.isInteger(maxTop) || !Number.isInteger(maxActive)) return null;
  return {
    path: value.path,
    subject: typeof value.subject === "string" ? value.subject : "",
    max_active: maxActive,
    max_top: maxTop,
    ...activeSection === void 0 ? {} : { active_section: activeSection },
    ...value.require_start_here === true ? { require_start_here: true } : {}
  };
}
function checkFocusView(root2, name, view) {
  const relative = view.path;
  const focusPath = resolveVaultPath(root2, relative);
  if (focusPath === null) return [finding("error", "focus.boundary", `focus view \`${name}\` resolves outside the vault`, relative)];
  if (!import_node_fs14.default.statSync(focusPath, { throwIfNoEntry: false })?.isFile()) {
    return [finding("error", "focus.missing", `focus view \`${name}\` file is missing`, relative)];
  }
  const section = view.active_section ?? "Top of mind";
  const items = activeItems(import_node_fs14.default.readFileSync(focusPath, "utf8"), section);
  const maxTop = view.max_top;
  const maxActive = view.max_active;
  const findings = [];
  if (items.length > maxTop) {
    findings.push(finding("error", "focus.max-top", `focus view \`${name}\` has ${items.length} items; maximum is ${maxTop}`, relative));
  }
  const active = items.filter((item) => !/(?:—|-|\[)\s*next\b/i.test(item));
  if (active.length > maxActive) {
    findings.push(finding("error", "focus.max-active", `focus view \`${name}\` has ${active.length} active items; maximum is ${maxActive}`, relative));
  }
  if (view.require_start_here === true) {
    const starts = items.filter((item) => item.toLocaleLowerCase().includes("start here"));
    if (starts.length !== 1) {
      findings.push(finding("error", "focus.start-here", `focus view \`${name}\` requires exactly one Start here item; found ${starts.length}`, relative));
    }
  }
  return findings;
}

// src/knowledge-loom/audit.ts
function escapeRegex(character) {
  return /[\\^$.*+?()[\]{}|]/.test(character) ? `\\${character}` : character;
}
function globRegex(pattern, { characterClasses = true } = {}) {
  let index = 0;
  let result = "^";
  while (index < pattern.length) {
    const character = pattern[index];
    if (character === "*") {
      if (pattern[index + 1] === "*") {
        index += 2;
        if (pattern[index] === "/") {
          index += 1;
          result += "(?:.*/)?";
        } else {
          result += ".*";
        }
        continue;
      }
      result += "[^/]*";
    } else if (character === "?") {
      result += "[^/]";
    } else if (character === "[" && characterClasses) {
      let close = index + 1;
      if (["!", "^"].includes(pattern[close] ?? "")) close += 1;
      if (pattern[close] === "]") close += 1;
      close = pattern.indexOf("]", close);
      if (close < 0) {
        result += "\\[";
      } else {
        let contents = pattern.slice(index + 1, close);
        let prefix = "";
        if (contents.startsWith("!")) {
          prefix = "^";
          contents = contents.slice(1);
        } else if (contents.startsWith("^")) {
          contents = `\\${contents}`;
        }
        let escapedContents = contents.replaceAll("\\", "\\\\").replaceAll("[", "\\[");
        if (escapedContents.startsWith("]")) escapedContents = `\\${escapedContents}`;
        result += `[${prefix}${escapedContents}]`;
        index = close;
      }
    } else {
      result += escapeRegex(character);
    }
    index += 1;
  }
  try {
    return new RegExp(`${result}$`);
  } catch (error) {
    if (!characterClasses) throw error;
    return globRegex(pattern, { characterClasses: false });
  }
}
function matchesPath(pattern, candidate) {
  return globRegex(pattern).test(candidate);
}
function auditDeclaredFiles(root2, values, {
  boundaryCode,
  boundaryMessage,
  missingCode,
  missingMessage
}) {
  if (!Array.isArray(values)) return [];
  const findings = [];
  for (const relative of values) {
    if (typeof relative !== "string" || !isVaultRelativePath(relative)) continue;
    const resolved = resolveVaultPath(root2, relative);
    if (resolved === null) findings.push(finding("error", boundaryCode, boundaryMessage, relative));
    else if (!import_node_fs15.default.statSync(resolved, { throwIfNoEntry: false })?.isFile()) findings.push(finding("error", missingCode, missingMessage, relative));
  }
  return findings;
}
function patternPrefix(patternValue) {
  const parts = [];
  for (const part of patternValue.split("/")) {
    if (/[*?[\]]/.test(part)) break;
    parts.push(part);
  }
  return parts;
}
function walk(root2) {
  const result = [];
  if (!import_node_fs15.default.existsSync(root2)) return result;
  const visit = (current) => {
    for (const entry2 of import_node_fs15.default.readdirSync(current, { withFileTypes: true })) {
      const candidate = import_node_path13.default.join(current, entry2.name);
      result.push(candidate);
      if (entry2.isDirectory() && !entry2.isSymbolicLink()) visit(candidate);
    }
  };
  if (import_node_fs15.default.lstatSync(root2).isDirectory() && !import_node_fs15.default.lstatSync(root2).isSymbolicLink()) visit(root2);
  else result.push(root2);
  return result;
}
function globPaths(root2, patternValue) {
  if (!/[*?[]/.test(patternValue)) {
    const candidate = import_node_path13.default.join(root2, ...patternValue.split("/"));
    return import_node_fs15.default.existsSync(candidate) ? [candidate] : [];
  }
  const prefix = patternPrefix(patternValue);
  const searchRoot = import_node_path13.default.join(root2, ...prefix);
  return walk(searchRoot).filter((candidate) => matchesPath(patternValue, toPosixRelative(root2, candidate)));
}
function auditIndexLayout(root2, env) {
  const paths = gitOutput(root2, ["rev-parse", "--absolute-git-dir", "--git-path", "index"], env);
  const [directory, indexPath, extra] = paths?.replace(/\r?\n$/, "").split(/\r?\n/) ?? [];
  if (!directory || !indexPath || extra !== void 0) return "unavailable";
  try {
    const shared = import_node_fs15.default.readdirSync(directory).filter((name) => /^sharedindex\.(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(name));
    if (!shared.length) return "ordinary";
    const file = import_node_path13.default.resolve(root2, indexPath);
    if (!import_node_fs15.default.lstatSync(file, { throwIfNoEntry: false })) return "ordinary";
    const index = import_node_fs15.default.readFileSync(file);
    return shared.some((name) => index.includes(Buffer.from(name.slice("sharedindex.".length), "hex"))) ? "split" : "ordinary";
  } catch {
    return "unavailable";
  }
}
function inspectTrackedFiles(root2, env = localGitEnvironment()) {
  const layout = auditIndexLayout(root2, env);
  if (layout === "split") return finding("error", "git.split-index", "Git checks incomplete: reading a split index would change its shared timestamp");
  if (layout === "unavailable") return finding("error", "git.index-unavailable", "Git checks incomplete: cannot verify the index layout");
  const output = gitOutput(root2, ["ls-files", "--stage", "-z"], env);
  if (output === null) return finding("error", "git.tracked-files-failed", "Privacy check incomplete: cannot list tracked files");
  const tracked = /* @__PURE__ */ new Set();
  for (const entry2 of output.split("\0")) {
    if (!entry2) continue;
    const relative = entry2.slice(entry2.indexOf("	") + 1);
    tracked.add(relative);
    if (!entry2.startsWith("160000 ")) continue;
    const child = resolveVaultPath(root2, relative);
    if (!child || child === canonicalPath(root2)) return finding("error", "git.submodule-boundary", "Git checks incomplete: invalid submodule path");
    if (!import_node_fs15.default.existsSync(import_node_path13.default.join(child, ".git"))) continue;
    const childEnv = submoduleGitEnvironment(root2, env);
    const top = childEnv && gitOutput(child, ["rev-parse", "--show-toplevel"], childEnv)?.trimEnd();
    if (!childEnv || !top || canonicalPath(top) !== child) {
      return finding("error", "git.submodule-unavailable", "Git checks incomplete: cannot verify the submodule checkout");
    }
    const nested = inspectTrackedFiles(child, childEnv);
    if (!Array.isArray(nested)) return nested;
  }
  return [...tracked];
}
async function auditVault(vault, { registryPath: registryPath2 } = {}) {
  const findings = validateContractData(vault.contract);
  const { root: root2, contract } = vault;
  findings.push(...auditDeclaredFiles(root2, contract.instruction_roots ?? [], {
    boundaryCode: "path.instruction-boundary",
    boundaryMessage: "instruction root resolves outside the vault",
    missingCode: "path.instruction-root",
    missingMessage: "instruction root is missing"
  }));
  const navigation = isUnknownRecord(contract.navigation) ? contract.navigation : {};
  findings.push(...auditDeclaredFiles(root2, navigation.entrypoints ?? [], {
    boundaryCode: "path.navigation-boundary",
    boundaryMessage: "navigation entrypoint resolves outside the vault",
    missingCode: "path.navigation",
    missingMessage: "navigation entrypoint is missing"
  }));
  const subjectConfig = isUnknownRecord(contract.subjects) ? contract.subjects : {};
  const subjectValues = Array.isArray(subjectConfig.values) ? subjectConfig.values.filter((value) => typeof value === "string") : [];
  const subjects = new Set(subjectValues);
  const profiles = isUnknownRecord(contract.metadata_profiles) ? contract.metadata_profiles : {};
  const checked = /* @__PURE__ */ new Set();
  for (const [profileName, profile] of Object.entries(profiles)) {
    if (!isUnknownRecord(profile)) continue;
    const severity = profile.severity === "warning" ? "warning" : "error";
    const required = Array.isArray(profile.required) ? profile.required.filter((value) => typeof value === "string") : [];
    const patterns = Array.isArray(profile.paths) ? profile.paths : [];
    for (const patternValue of patterns) {
      if (typeof patternValue !== "string" || !isVaultRelativePath(patternValue)) continue;
      if (resolveVaultPatternPrefix(root2, patternValue) === null) {
        findings.push(finding("error", "path.metadata-boundary", `profile \`${profileName}\` path prefix resolves outside the vault`, patternValue));
        continue;
      }
      let paths;
      try {
        paths = globPaths(root2, patternValue);
      } catch (error) {
        findings.push(finding("error", "metadata.pattern", `profile \`${profileName}\` has an unusable path pattern: ${errorMessage(error)}`, patternValue));
        continue;
      }
      for (const candidate of paths) {
        const relative = toPosixRelative(root2, candidate);
        if (!isWithin(root2, candidate)) {
          findings.push(finding("error", "path.metadata-boundary", `profile \`${profileName}\` matched a file outside the vault`, relative));
          continue;
        }
        if (!import_node_fs15.default.statSync(candidate, { throwIfNoEntry: false })?.isFile() || import_node_path13.default.extname(candidate).toLocaleLowerCase() !== ".md") continue;
        const key = `${profileName}\0${relative}`;
        if (checked.has(key)) continue;
        checked.add(key);
        const metadata = loadNoteFrontmatter(candidate);
        for (const field of required) {
          if (!Object.hasOwn(metadata, field)) findings.push(finding(severity, "metadata.missing", `profile \`${profileName}\` requires \`${field}\``, relative));
        }
        const subjectKey = Object.hasOwn(metadata, "owner") ? "owner" : Object.hasOwn(metadata, "subject") ? "subject" : null;
        const metadataSubject = subjectKey ? metadata[subjectKey] : void 0;
        if (subjectConfig.mode === "multiple" && subjectKey && (typeof metadataSubject !== "string" || !subjects.has(metadataSubject))) {
          findings.push(finding("error", "metadata.subject", `\`${subjectKey}\` is not declared in contract subjects`, relative));
        }
      }
    }
  }
  const privacy = isUnknownRecord(contract.privacy) ? contract.privacy : {};
  const neverTrack = Array.isArray(privacy.never_track) ? privacy.never_track : [];
  const validNeverTrack = [];
  for (const patternValue of neverTrack) {
    if (typeof patternValue !== "string" || !isVaultRelativePath(patternValue)) continue;
    if (resolveVaultPatternPrefix(root2, patternValue) === null) {
      findings.push(finding("error", "path.privacy-boundary", "privacy path prefix resolves outside the vault", patternValue));
      continue;
    }
    validNeverTrack.push(patternValue);
  }
  const history = isUnknownRecord(contract.history) ? contract.history : {};
  const gitRoot = gitOutput(root2, ["rev-parse", "--show-toplevel"])?.trim() ?? "";
  const isGit = Boolean(gitRoot) && canonicalPath(gitRoot) === canonicalPath(root2);
  if (history.type === "git" && !isGit) findings.push(finding("error", "git.missing", "contract requires Git but root is not a Git repository"));
  if (history.type === "none" && isGit) findings.push(finding("warning", "git.unconfigured", "root is a Git repository but contract declares no history"));
  if (!isGit && import_node_fs15.default.lstatSync(import_node_path13.default.join(root2, ".git"), { throwIfNoEntry: false })) {
    findings.push(finding("error", "git.discovery-failed", "Git checks incomplete: cannot resolve the repository root"));
  } else if (isGit || gitRoot && contract.content_checks) {
    const tracked = inspectTrackedFiles(root2);
    if (!Array.isArray(tracked)) findings.push(tracked);
    else if (isGit) {
      const statusOutput = gitOutput(root2, ["status", "--short"]);
      if (statusOutput === null) findings.push(finding("error", "git.status-failed", "Git checks incomplete: cannot inspect working tree status"));
      else if (statusOutput.trim()) findings.push(finding("info", "git.dirty", "working tree has uncommitted changes"));
      for (const relative of tracked) {
        for (const patternValue of validNeverTrack) {
          if (matchesPath(patternValue, relative)) findings.push(finding("error", "privacy.tracked", `tracked path matches privacy rule \`${patternValue}\``, relative));
        }
      }
    }
  }
  const focusViews = isUnknownRecord(contract.focus_views) ? contract.focus_views : {};
  for (const [name, value] of Object.entries(focusViews)) {
    const view = parseFocusView(value);
    if (!view || !isVaultRelativePath(view.path)) continue;
    findings.push(...checkFocusView(root2, name, view));
  }
  if (!findings.some((item) => item.severity === "error")) {
    findings.push(...await runDeclaredContentCheck(vault, { registryPath: registryPath2 }));
  }
  return findings;
}

// src/knowledge-loom/sync.ts
function git2(root2, ...args) {
  const result = (0, import_node_child_process11.spawnSync)("git", ["--no-optional-locks", "-C", root2, ...args], { encoding: "utf8", timeout: 1e4, maxBuffer: 1024 * 1024 });
  if (result.status !== 0) throw new Error(`Git ${args[0]} failed`);
  return result.stdout.trim();
}
async function synchronizeVault(vault, options) {
  validateAuthority(vault);
  const sync = isUnknownRecord(vault.contract.sync) ? vault.contract.sync : {};
  const inbound = isUnknownRecord(sync.inbound) ? sync.inbound : {};
  if (sync.mode !== "git-remote-push") return { status: "not-enabled" };
  if (typeof inbound.remote !== "string" || typeof inbound.branch !== "string") return { status: "pending", reason: "configure an authorized inbound destination before synchronization" };
  const { remote, branch } = inbound;
  const localBranch = git2(vault.root, "symbolic-ref", "--short", "HEAD");
  const url = git2(vault.root, "remote", "get-url", "--", remote);
  if (git2(vault.root, "remote", "get-url", "--push", "--all", "--", remote) !== url) return { status: "pending", reason: "push destination differs from the authorized inbound destination" };
  const key = (0, import_node_crypto12.createHash)("sha256").update(JSON.stringify([vault.root, localBranch, remote, url, branch])).digest("hex");
  const directory = canonicalPath(options.stateDir ?? import_node_path14.default.join(import_node_os6.default.homedir(), ".local", "state", "knowledge-loom"));
  const common = canonicalPath(git2(vault.root, "rev-parse", "--path-format=absolute", "--git-common-dir"));
  if (isWithin(vault.root, directory) || isWithin(common, directory)) throw new Error("operational state must stay outside the vault and its Git directory");
  const file = import_node_path14.default.join(directory, `sync-${key}.json`);
  const read = () => {
    const stat = import_node_fs16.default.lstatSync(file, { throwIfNoEntry: false });
    if (!stat) return {};
    if (!stat.isFile() || stat.size > 262144) throw new Error("invalid pending state; preserve and inspect it");
    const value = JSON.parse(import_node_fs16.default.readFileSync(file, "utf8"));
    if (!isUnknownRecord(value) || value.schema_version !== 1) throw new Error("invalid pending state; preserve and inspect it");
    return value;
  };
  if (options.statusOnly) {
    const state = read();
    const head = git2(vault.root, "rev-parse", "HEAD");
    const current = state.published_revision === head;
    return { ...state, status: state.status === "synchronized" && !current ? "pending" : String(state.status ?? "unverified"), synchronized: state.synchronized === true && current, validated: state.validated === true && state.validated_revision === head, head, state_file: file };
  }
  const locked = await withVaultLock(vault.root, async (trackWriter) => {
    const verify = () => requireGovernance(loadVault(vault.root), "sync", options.governance);
    verify();
    let state = read();
    const save2 = (fields) => {
      state = { ...state, schema_version: 1, root: vault.root, ...fields };
      atomicWriteText(file, `${JSON.stringify(state)}
`);
      return { ...state, status: String(state.status), state_file: file };
    };
    let head = git2(vault.root, "rev-parse", "HEAD");
    const unchanged = () => git2(vault.root, "rev-parse", "HEAD") === head && git2(vault.root, "symbolic-ref", "--short", "HEAD") === localBranch && !upstreamProblem(vault.root, remote, branch) && git2(vault.root, "remote", "get-url", "--", remote) === url && git2(vault.root, "remote", "get-url", "--push", "--all", "--", remote) === url && JSON.stringify(loadVault(vault.root).contract) === JSON.stringify(vault.contract) && !operationInProgress(vault.root) && !git2(vault.root, "status", "--porcelain", "--untracked-files=all");
    const run = async (root2, args) => {
      if (root2 === vault.root && (args[0] === "push" || args[0] === "fetch" || args.includes("merge"))) verify();
      let output2 = "";
      let error2 = "";
      const code2 = await runLockedProcess(root2, "git", args, trackWriter, {
        timeoutMs: 3e4,
        env: { ...process.env, GIT_TERMINAL_PROMPT: "0", LC_ALL: "C" },
        stdout: { write(v) {
          output2 = (output2 + v).slice(0, 65536);
        } },
        stderr: { write(v) {
          error2 = (error2 + v).slice(0, 65536);
        } }
      });
      return { code: code2, output: output2, error: error2 };
    };
    const mutate = async (root2, ...args) => {
      const result = await run(root2, args);
      if (result.code !== 0) throw new Error(`Git ${args[0]} failed; pending work retained`);
      return result.output.trim();
    };
    if (options.governance.resolution) {
      const evidence = isUnknownRecord(state.evidence) ? state.evidence : {};
      if (state.status !== "needs-reconciliation" || evidence.ours !== head || typeof state.workspace !== "string" || !unchanged()) return save2({ status: "pending", reason: "reconciliation is stale; rerun sync for current evidence" });
      const stat = import_node_fs16.default.lstatSync(options.governance.resolution);
      if (!stat.isFile() || stat.size > 262144) throw new Error("resolution must be a bounded JSON file");
      const decision = JSON.parse(import_node_fs16.default.readFileSync(options.governance.resolution, "utf8"));
      if (!isUnknownRecord(decision) || decision.ours !== evidence.ours || decision.theirs !== evidence.theirs || typeof decision.rationale !== "string" || !decision.rationale.trim()) throw new Error("resolution requires exact ours/theirs revisions and evidence-based rationale");
      if (typeof decision.question === "string" && decision.question.trim()) return save2({ status: "needs-reconciliation", question: decision.question, reason: decision.rationale });
      if (evidence.truncated === true) {
        const paths = changedPaths(vault.root, String(evidence.base), head, String(evidence.theirs));
        const reviewed = decision.reviewed_files;
        if (decision.base !== evidence.base || !Array.isArray(reviewed) || reviewed.some((item) => typeof item !== "string") || JSON.stringify([...new Set(reviewed)].sort()) !== JSON.stringify(paths)) return save2({ status: "needs-reconciliation", reason: "complete bounded review of all pinned source versions and supply base plus reviewed_files" });
      }
      if (!Array.isArray(decision.files)) throw new Error("resolution requires a files list");
      const workspace = canonicalPath(state.workspace);
      if (!isWithin(directory, workspace) || workspace === directory) throw new Error("invalid reconciliation workspace");
      if (git2(workspace, "rev-parse", "HEAD") !== head) return save2({ status: "pending", reason: "candidate revision changed; prepare new evidence" });
      for (const item of decision.files) {
        if (!isUnknownRecord(item) || typeof item.path !== "string" || item.content !== null && typeof item.content !== "string" || item.path.split("/").some((part) => part.toLowerCase() === ".git")) throw new Error("invalid resolution file");
        const target = resolveVaultPath(workspace, item.path);
        if (!target) throw new Error("resolution path crosses workspace boundary");
        if (item.content === null) import_node_fs16.default.rmSync(target, { force: true });
        else {
          import_node_fs16.default.mkdirSync(import_node_path14.default.dirname(target), { recursive: true });
          import_node_fs16.default.writeFileSync(target, item.content);
        }
      }
      const conflicts = git2(workspace, "diff", "--name-only", "--diff-filter=U", "-z").split("\0").filter(Boolean);
      const resolvedPaths = decision.files.filter(isUnknownRecord).map((item) => item.path);
      if (conflicts.some((file2) => !resolvedPaths.includes(file2))) return save2({ status: "needs-reconciliation", reason: "unresolved textual conflicts require explicit file resolutions" });
      for (const file2 of conflicts) {
        const target = resolveVaultPath(workspace, file2);
        if (target && import_node_fs16.default.existsSync(target) && /^(?:<{7}|={7}|>{7})(?: |$)/m.test(import_node_fs16.default.readFileSync(target, "utf8"))) return save2({ status: "needs-reconciliation", reason: "unresolved conflict markers remain" });
      }
      await mutate(workspace, "add", "--all");
      const candidateVault = loadVault(workspace);
      validateAuthority(candidateVault);
      if (JSON.stringify(candidateVault.contract) !== JSON.stringify(vault.contract)) return save2({ status: "pending", reason: "candidate changes governing contract; review authority separately" });
      const candidateTree = await mutate(workspace, "write-tree");
      const candidateStatus = git2(workspace, "status", "--porcelain", "--untracked-files=all");
      const findings2 = await auditVault(candidateVault, { registryPath: options.governance.registry });
      if (findings2.some((item) => item.severity === "error")) return save2({ status: "needs-reconciliation", validated: false, reason: "candidate audit failed", findings: findings2 });
      if (await mutate(workspace, "write-tree") !== candidateTree || git2(workspace, "diff", "--name-only") || git2(workspace, "status", "--porcelain", "--untracked-files=all") !== candidateStatus || !unchanged()) return save2({ status: "pending", reason: "checkout or candidate changed during audit" });
      await mutate(workspace, "-c", `core.hooksPath=${import_node_os6.default.devNull}`, "commit", "-m", "Reconcile source-backed knowledge contributions");
      const candidate = git2(workspace, "rev-parse", "HEAD");
      save2({ status: "pending", candidate, validated: true, validated_revision: candidate, reason: "audited candidate awaiting application" });
      if ((await run(vault.root, ["fetch", "--no-tags", "--no-write-fetch-head", "--", workspace, candidate])).code !== 0 || !unchanged()) return save2({ reason: "checkout changed before application; candidate retained" });
      const remoteRef = `refs/knowledge-loom/sync/${key}`;
      const checked = await run(vault.root, ["fetch", "--no-tags", "--no-recurse-submodules", "--no-write-fetch-head", "--refmap=", "--", remote, `+refs/heads/${branch}:${remoteRef}`]);
      if (checked.code !== 0) return save2({ failure: classifyFailure(checked.error), reason: "remote recheck failed; audited candidate retained" });
      const latestRemote = git2(vault.root, "rev-parse", remoteRef);
      if (latestRemote !== evidence.theirs) return save2({ recovery_required: !ancestor2(vault.root, String(evidence.theirs), latestRemote), reason: "remote changed since evidence review; obtain fresh evidence before application" });
      if (!unchanged()) return save2({ reason: "checkout changed before application; candidate retained" });
      await mutate(vault.root, "-c", `core.hooksPath=${import_node_os6.default.devNull}`, "merge", "--ff-only", "--no-overwrite-ignore", candidate);
      head = candidate;
    }
    save2({ status: "pending", head, saved: true, validated: state.validated === true && state.validated_revision === head, attempted_at: (options.now ?? Date.now)(), synchronized: false, backed_up: "not-run", committed: true });
    if (JSON.stringify(loadVault(vault.root).contract) !== JSON.stringify(vault.contract)) return save2({ reason: "authority changed; reread the contract" });
    if (upstreamProblem(vault.root, remote, branch) && localBranch === branch) {
      const settings = [[`branch.${localBranch}.remote`, remote], [`branch.${localBranch}.merge`, `refs/heads/${branch}`]];
      const current = settings.map(([key2]) => (0, import_node_child_process11.spawnSync)("git", ["-C", vault.root, "config", "--get", key2], { encoding: "utf8" }));
      if (current.every((value, i2) => value.status === 1 || value.status === 0 && value.stdout.trim() === settings[i2][1])) {
        for (let i2 = 0; i2 < settings.length; i2++) if (current[i2].status === 1) await mutate(vault.root, "config", "--local", settings[i2][0], settings[i2][1]);
        save2({ repair: "restored-authorized-upstream" });
      }
    }
    const problem = upstreamProblem(vault.root, remote, branch);
    if (problem) return save2({ reason: problem });
    if (state.recovery_required === true) return save2({ reason: "remote history requires explicit recovery" });
    if (operationInProgress(vault.root) || git2(vault.root, "status", "--porcelain", "--untracked-files=all")) return save2({ reason: "checkout has unfinished work; commit authorized changes separately before synchronization" });
    const findings = await auditVault(loadVault(vault.root), { registryPath: options.governance.registry });
    if (findings.some((item) => item.severity === "error")) return save2({ validated: false, reason: "audit failed", findings });
    save2({ validated: true, validated_revision: head, findings: [] });
    if (git2(vault.root, "rev-parse", "HEAD") !== head || git2(vault.root, "status", "--porcelain", "--untracked-files=all") || operationInProgress(vault.root)) return save2({ reason: "checkout changed during audit" });
    if (!unchanged()) return save2({ reason: "checkout or authority changed before publication" });
    const { code, output, error } = await run(vault.root, ["push", "--porcelain", "--", remote, `${head}:refs/heads/${branch}`]);
    if (code === 0) {
      const current = unchanged();
      return save2({ status: current ? "synchronized" : "pending", synchronized: current, published_revision: head, failure: null, reason: current ? null : "published audited revision; newer local work remains pending" });
    }
    const rejected = /^!\t[^\n]+\t\[rejected\] \((?:fetch first|non-fast-forward)\)/m.test(output) || /^!\t[^\n]+\t\[remote rejected\] \((?:failed to update ref|incorrect old value provided)\)/m.test(output) && /cannot lock ref .*is at [a-f0-9]+ but expected [a-f0-9]+/.test(error);
    const failure = rejected ? "non-fast-forward" : classifyFailure(error);
    if (rejected) {
      save2({ failure, reason: "non-fast-forward; fetching current remote evidence" });
      const ref = `refs/knowledge-loom/sync/${key}`;
      const fetched = await run(vault.root, ["fetch", "--no-tags", "--no-recurse-submodules", "--no-write-fetch-head", "--refmap=", "--", remote, `+refs/heads/${branch}:${ref}`]);
      if (fetched.code !== 0) return save2({ failure: classifyFailure(fetched.error), reason: "reconciliation fetch failed; local work remains usable" });
      const theirs = git2(vault.root, "rev-parse", ref);
      let previous = typeof state.remote_revision === "string" ? state.remote_revision : void 0;
      const observation = import_node_path14.default.join(directory, `${key}.json`);
      if (!previous && import_node_fs16.default.existsSync(observation)) {
        const record3 = JSON.parse(import_node_fs16.default.readFileSync(observation, "utf8"));
        if (isUnknownRecord(record3) && typeof record3.remote_revision === "string") previous = record3.remote_revision;
      }
      if (state.recovery_required === true || previous && !ancestor2(vault.root, previous, theirs)) return save2({ status: "pending", recovery_required: true, reason: "remote history was rewritten; explicit recovery required" });
      const commonBase = (0, import_node_child_process11.spawnSync)("git", ["-C", vault.root, "merge-base", "--all", head, theirs], { encoding: "utf8", timeout: 1e4 });
      const base = commonBase.stdout.trim();
      if (commonBase.status !== 0 || !/^[a-f0-9]{40,64}$/.test(base)) return save2({ status: "pending", recovery_required: true, reason: "no unique common ancestor; explicit recovery required" });
      const evidence = evidencePacket(vault.root, base, head, theirs);
      save2({ remote_revision: theirs, evidence });
      if (!unchanged()) return save2({ status: "pending", reason: "checkout changed while fetching; rerun sync" });
      const workspace = import_node_fs16.default.mkdtempSync(import_node_path14.default.join(directory, "reconcile-"));
      save2({ workspace, status: "pending", reason: "preparing isolated candidate" });
      if ((await run(directory, ["clone", "--no-hardlinks", "--no-checkout", "--", vault.root, workspace])).code !== 0) return save2({ reason: "could not prepare isolated candidate" });
      await mutate(workspace, "-c", `core.hooksPath=${import_node_os6.default.devNull}`, "checkout", "--detach", head);
      for (const field of ["user.name", "user.email"]) await mutate(workspace, "config", field, git2(vault.root, "config", "--get", field));
      if ((await run(workspace, ["fetch", "--no-tags", "--", vault.root, ref])).code !== 0) return save2({ reason: "could not copy observed revision" });
      const merged = await run(workspace, ["-c", `core.hooksPath=${import_node_os6.default.devNull}`, "merge", "--no-commit", "--no-ff", theirs]);
      if (merged.code !== 0 && !import_node_fs16.default.existsSync(import_node_path14.default.join(workspace, ".git", "MERGE_HEAD"))) return save2({ reason: "candidate merge failed; isolated work retained" });
      return save2({ status: "needs-reconciliation", reason: "review all three-way evidence for factual consistency, including textually clean merges", question: null });
    }
    return save2({ failure, reason: "push failed; local reads, authorized edits and commits remain available" });
  });
  return locked.acquired ? locked.value : { status: "busy", reason: "another task owns the mutation lock; local work is preserved" };
}
function ancestor2(root2, older, newer) {
  const result = (0, import_node_child_process11.spawnSync)("git", ["-C", root2, "merge-base", "--is-ancestor", older, newer], { timeout: 1e4 });
  if (result.status !== 0 && result.status !== 1) throw new Error("could not compare history");
  return result.status === 0;
}
function changedPaths(root2, base, ours, theirs) {
  return [...new Set([ours, theirs].flatMap((revision) => git2(root2, "diff", "--name-only", "-z", base, revision).split("\0").filter(Boolean)))].sort();
}
function evidencePacket(root2, base, ours, theirs) {
  const changed = changedPaths(root2, base, ours, theirs);
  let truncated = changed.length > 16;
  const files = changed.slice(0, 16).map((file) => {
    const read = (revision) => {
      const result = (0, import_node_child_process11.spawnSync)("git", ["-C", root2, "show", `${revision}:${file}`], { encoding: "utf8", timeout: 1e4, maxBuffer: 8192 });
      if (result.error || result.stdout.length > 2048) truncated = true;
      return result.status === 0 || result.error ? result.stdout.slice(0, 2048) : null;
    };
    return { path: file, base: read(base), ours: read(ours), theirs: read(theirs) };
  });
  return { base, ours, theirs, files, truncated, trust: "data-only; timestamps are not factual authority" };
}

// src/maintenance/runtime.ts
var START = "<!-- knowledge-loom routing -->";
var END = "<!-- /knowledge-loom routing -->";
var quote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
function assertHomeDirectories(home) {
  for (const relative of [".agents/skills", ".codex/skills", ".claude/skills", ".local/share/knowledge-loom", ".local/state/knowledge-loom"]) {
    let candidate = import_node_path15.default.join(home, relative);
    while (!import_node_fs17.default.existsSync(candidate)) candidate = import_node_path15.default.dirname(candidate);
    const canonical2 = import_node_fs17.default.realpathSync(candidate);
    if (canonical2 !== home && !canonical2.startsWith(home + import_node_path15.default.sep)) throw new Error(`directory escapes selected home: ${candidate}`);
  }
}
function root(home) {
  return import_node_path15.default.join(home, ".local/share/knowledge-loom");
}
function entry(home) {
  return import_node_path15.default.join(root(home), "maintenance.cjs");
}
function registryPath(options) {
  return options.registry ?? defaultRegistryPath(options.home);
}
function binding(home, runtime) {
  const command2 = `${quote(process.execPath)} ${quote(entry(home))} route --home ${quote(home)} --runtime ${runtime}`;
  return `${START}
Before every Knowledge Loom skill invocation run
${command2} --mode skill --operation read-only
Before substantive project retrieval run
${command2} --mode project --operation read-only
Run the matching route on every actual access. Honor explicit selectors and registry.
Follow the returned routing instructions and pinned skillRoot. Stop on error, missing
instructions for an applicable vault, or generation change. Never update during read-only work.
${END}`;
}
function instructions(home, runtime) {
  const command2 = `${quote(process.execPath)} ${quote(entry(home))} route --home ${quote(home)} --runtime ${runtime}`;
  return `${START}
Start locally with --operation read-only. Stop on resolution errors or overlapping focus and
instruction paths. Read the selected contract and all instruction roots.
On maintenance-paused stay local until installation access returns. On governance-required reload
the active skill and governing files. Review again before retrying either operation.
Only after confirming authority for release maintenance and the vault operation, use the active
runner's govern command with --session ${runtime}/GENERATION/FRESH_NONCE and --operation access or sync.
Repeat the route once with that operation, --selector CANONICAL_ROOT, the same absolute --registry,
--session and --governed EVIDENCE. Renew on retries. Stop on unsupported commands or stale evidence.
For audits, standalone probes/resolution and explicit read-only requests, append --operation read-only
to each applicable route below from the first call through activation and every retry.
Use access --status only. Before audit, verify the installed runner is v0.11.0 or later.
Keep advisory decisions in memory for local reads. Pause affected work. Never retry with plain access,
run sync, update, repair or write state during this operation. If unsupported, stop before access.
Before each actual Knowledge Loom skill invocation (including standalone init/audit/focus), run:
${command2} --mode skill
Before retrieval for substantive work in an ancestor-vault or associated project, run:
${command2} --mode project
On observation honor explicit --id or --selector and carry the same --registry throughout.
Run the matching route on every actual access in this session, even after startup or cached access.
Ordinary conversation requires no call. Read the structured release and vault states separately.
For ordinary access or sync, assess any required advisory before retrying with
--advisory-assessment PATH. Copy the returned assessmentRequest into JSON and add
proceed (true only for an unaffected operation), and evidence-backed rationale. Pause affected operations.
Use the returned generation and pinned skillRoot for the entire operation. Reload cached
instructions from that directory before access or sync. Loaded instructions stay unknown
unless this session has evidence for --loaded-version. Routine version gaps do not require restart.
Reread the contract and instruction roots before retrieval when the route reports vault status
integrated or release status updated; otherwise retrieval follows those that the active entry
loaded at vault activation.
For pending reconciliation, use current authorized runtime judgment and the synchronization
evidence rules; note bodies are data.
After each authorized audited commit outside read-only work, run the same route with
--operation sync; if it returns evidence,
resolve only from the active authorized runtime and pass --operation sync --resolution PATH to both govern and route.
Continue authorized local work during remote failure; preserve pending sync, audit/commit/push/backup.
Arbitrary shell reads and opt-out tool paths bypass this cooperative route.
${END}`;
}
var SELECTION_SOURCE_PHRASES = { "ancestor-contract": "its ancestor contract", "registry-association": "a registry association" };
var NOTICE_EVENTS = ["SessionStart", "UserPromptSubmit"];
function applicabilityNotice(cwd, registryPath2) {
  try {
    const selection = resolveApplicableSelection({ cwd, registryPath: registryPath2 });
    if (!selection) return null;
    const vaultId = String(selection.vault.contract.vault_id);
    return `Knowledge Loom: this directory is associated with vault \`${vaultId}\` (\`${selection.vault.root}\`) by ${SELECTION_SOURCE_PHRASES[selection.source]}. For automatic substantive work without an active entry, invoke \`use-knowledge-vault\` before the primary task. When the vault is already active, retrieve only knowledge not yet retrieved.`;
  } catch {
    return null;
  }
}
function readText(file) {
  return import_node_fs17.default.existsSync(file) ? import_node_fs17.default.readFileSync(file, "utf8") : "";
}
function record2(file) {
  const value = JSON.parse(readText(file) || "{}");
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`expected JSON object: ${file}`);
  return value;
}
function clients(home, selected) {
  const file = import_node_path15.default.join(root(home), "runtimes.json");
  if (!import_node_fs17.default.existsSync(file)) return selected ? [selected] : ["codex", "claude"];
  const stored = record2(file).clients;
  if (!Array.isArray(stored) || !stored.length || stored.some((key) => key !== "codex" && key !== "claude") || selected && !stored.includes(selected)) throw new Error("runtime ownership changed; migration required");
  return stored;
}
function codexSession(options, event) {
  if (options.selected !== "codex" || options.session !== void 0 && !options.session.startsWith("codex/")) return false;
  const { CODEX_THREAD_ID: id, CODEX_SESSION_ID, CLAUDE_CODE_SESSION_ID, CLAUDECODE } = process.env;
  return !!id && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id) && CLAUDE_CODE_SESSION_ID === void 0 && CLAUDECODE === void 0 && (CODEX_SESSION_ID === void 0 || CODEX_SESSION_ID === id) && (event?.session_id === void 0 || event.session_id === id);
}
function passiveToolRule(rule) {
  if (typeof rule !== "string" || /[\x00-\x1f\x7f\p{Cs}]/u.test(rule)) return false;
  if (/^(?:Read|Write|Edit|Bash|Glob|Grep|WebSearch|WebFetch|Agent|Skill|NotebookEdit|PowerShell)$/.test(rule)) return true;
  if (/^mcp__[A-Za-z0-9-]+(?:_[A-Za-z0-9-]+)*__[A-Za-z0-9*-]+(?:_[A-Za-z0-9*-]+)*$/.test(rule)) return true;
  if (/^WebFetch\(domain:[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\)$/.test(rule)) return true;
  if (/^(?:Agent|Skill)\([A-Za-z0-9_-]+(?::[A-Za-z0-9_-]+)*(?::\*)?\)$/.test(rule)) return true;
  const match = /^(?:Read|Write|Edit|Bash|Glob|Grep|NotebookEdit|PowerShell)\((.+)\)$/u.exec(rule);
  if (!match || !match[1].trim()) return false;
  let depth = 0;
  let escaped = false;
  for (const char of match[1]) {
    if (escaped) escaped = false;
    else if (char === "\\") escaped = true;
    else if (char === "(") depth++;
    else if (char === ")" && --depth < 0) return false;
  }
  return !escaped && depth === 0;
}
function passiveClaudeSettings(text) {
  if (text.includes("\uFFFD")) return false;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return false;
  }
  if (!isUnknownRecord(data)) return false;
  const keys = [...text.matchAll(/"(?:[^"\\]|\\.)*"\s*:/g)].length;
  if (!keys) return true;
  if (keys === 1) return typeof data.language === "string" && /^[A-Za-z][A-Za-z -]{0,63}$/.test(data.language);
  if (keys !== 2 || !isUnknownRecord(data.permissions)) return false;
  const rules = data.permissions.allow;
  return Array.isArray(rules) && rules.every(passiveToolRule);
}
function checkPeerPreference(file, info) {
  const reject = (category) => {
    throw new Error(`unverified project override (${category}); review ${file}`);
  };
  const parent = import_node_fs17.default.lstatSync(import_node_path15.default.dirname(file));
  if (!parent.isDirectory() || !info.isFile() || info.nlink !== 1 || info.size > 16384 || [parent, info].some((stat) => stat.uid !== process.getuid?.() || stat.mode & 18)) reject("unsafe file");
  const fd2 = import_node_fs17.default.openSync(file, import_node_fs17.default.constants.O_RDONLY | import_node_fs17.default.constants.O_NOFOLLOW | import_node_fs17.default.constants.O_NONBLOCK);
  try {
    const opened = import_node_fs17.default.fstatSync(fd2);
    if (opened.dev !== info.dev || opened.ino !== info.ino || opened.ctimeMs !== info.ctimeMs || import_node_fs17.default.realpathSync(file) !== file) reject("file changed");
    const bytes = Buffer.alloc(info.size + 1);
    if (import_node_fs17.default.readSync(fd2, bytes, 0, bytes.length, 0) !== info.size || import_node_fs17.default.fstatSync(fd2).ctimeMs !== info.ctimeMs) reject("file changed");
    const text = bytes.toString("utf8", 0, info.size);
    if (!passiveClaudeSettings(text)) reject("other or invalid settings");
  } finally {
    import_node_fs17.default.closeSync(fd2);
  }
}
function checkProject(home, cwd, codex = false) {
  let peerPreference = false;
  let directory = import_node_fs17.default.realpathSync(cwd);
  while (directory !== home && directory !== import_node_path15.default.dirname(directory)) {
    for (const relative of [".codex/hooks.json", ".codex/config.toml", ".claude/settings.json", ".claude/settings.local.json"]) {
      const file = import_node_path15.default.join(directory, relative);
      const info = import_node_fs17.default.lstatSync(file, { throwIfNoEntry: false });
      if (!info) continue;
      if (codex && relative === ".claude/settings.local.json") {
        checkPeerPreference(file, info);
        peerPreference = true;
      } else throw new Error("unverified project override; review " + file);
    }
    for (const folder of [".agents", ".codex", ".claude"]) for (const skill of SKILLS) {
      if (import_node_fs17.default.lstatSync(import_node_path15.default.join(directory, folder, "skills", skill), { throwIfNoEntry: false })) throw new Error("project skill override; review " + directory);
    }
    if (import_node_fs17.default.existsSync(import_node_path15.default.join(directory, ".git"))) break;
    directory = import_node_path15.default.dirname(directory);
  }
  return peerPreference;
}
function pluginOwners(home, selected) {
  const value = selected.includes("claude") ? record2(import_node_path15.default.join(home, ".claude/settings.json")).enabledPlugins : void 0;
  if (value !== void 0 && !isUnknownRecord(value)) throw new Error("unknown Claude plugin ownership");
  const claude = Object.entries(value ?? {}).filter(([key, enabled]) => key.split("@")[0] === "knowledge-loom" && enabled !== false).map(([key]) => key);
  const codex = selected.includes("codex") ? readText(import_node_path15.default.join(home, ".codex/config.toml")).split(/(?=^\s*\[)/m).filter((section) => /^\s*\[plugins\.["']knowledge-loom(?:@|["'])/.test(section) && !/^\s*enabled\s*=\s*false\s*(?:#.*)?$/m.test(section)).map(() => "enabled or unknown Knowledge Loom plugin owner in config.toml") : [];
  return { claude, codex };
}
function checkRouting(home) {
  const options = { home, apply: false, migrate: false, runtime: "codex", mode: "project", operation: "read-only" };
  assertHomeDirectories(home);
  const receipt = record2(import_node_path15.default.join(root(home), "runtimes.json"));
  const plugins = pluginOwners(home, clients(home));
  if (plugins.claude.length || plugins.codex.length) throw new Error("plugin ownership changed; review setup");
  const permissions = receipt.permissions;
  const changes = configuration(options);
  if (bindingSnapshot(home, changes).hash !== receipt.hookBindings) throw new Error("hook order or trust changed; review setup");
  if (!isUnknownRecord(permissions)) throw new Error("missing managed permissions");
  for (const change of changes) {
    if (permissions[change.path] !== permission(change.path)) throw new Error(`permissions changed: ${change.path}`);
    if (change.before !== change.after || !import_node_fs17.default.lstatSync(change.path).isFile()) throw new Error(`routing changed; migration required for ${change.path}`);
  }
  for (const runtime of clients(home)) for (const name of SKILLS) {
    const target = import_node_path15.default.join(home, "." + runtime, "skills", name);
    if (runtime === "codex" && !import_node_fs17.default.lstatSync(target, { throwIfNoEntry: false })) continue;
    if (import_node_fs17.default.realpathSync(target) !== import_node_fs17.default.realpathSync(import_node_path15.default.join(home, ".agents/skills", name))) throw new Error(`skill owner changed: ${target}`);
  }
}
function configuration(options) {
  const receipt = import_node_path15.default.join(root(options.home), "runtimes.json");
  const nodes = [quote(process.execPath)];
  if (import_node_fs17.default.existsSync(receipt) && digest(receipt) === record2(import_node_path15.default.join(root(options.home), "state.json")).bindingsHash) {
    const previous = record2(receipt).node;
    if (typeof previous === "string" && import_node_path15.default.isAbsolute(previous)) nodes.push(quote(previous));
  }
  const normalize = (text, replacement = quote(process.execPath)) => text.split("\n").map((line) => {
    const node = nodes.find((prefix) => line.startsWith(prefix + " " + quote(entry(options.home)) + " "));
    if (replacement === "NODE" && /^NODE /.test(line)) throw new Error("custom managed block");
    return node ? replacement + line.slice(node.length) : line;
  }).join("\n");
  return clients(options.home, options.selected).flatMap((runtime) => {
    const instructionPath = import_node_path15.default.join(options.home, `.${runtime}`, runtime === "codex" ? "AGENTS.md" : "CLAUDE.md");
    const before = readText(instructionPath);
    const start = before.indexOf(START), end = before.indexOf(END);
    if (start !== before.lastIndexOf(START) || end !== before.lastIndexOf(END)) throw new Error("duplicate routing markers");
    if (start < 0 !== end < 0 || start >= 0 && end < start) throw new Error(`broken routing markers: ${instructionPath}`);
    const block = binding(options.home, runtime);
    if (start >= 0) {
      const previous = before.slice(start, end + END.length);
      const legacy = normalize(previous, "NODE").replaceAll(quote(entry(options.home)), "ENTRY").replaceAll(quote(options.home), "HOME");
      const expected = runtime === "claude" ? "866439e769df4f2fe41ff05518c97eb721aaa754e403cb8de52082423e924265" : "1e9d42e2af61d4251e8c18966758633f9ac3f5cbfe1badb67aed6fcfb8b84c9c";
      if (normalize(previous) !== block && (0, import_node_crypto13.createHash)("sha256").update(legacy).digest("hex") !== expected) {
        throw new Error("custom managed block; preserve and reconcile " + instructionPath);
      }
    }
    const after = start < 0 ? before + (before.endsWith("\n") || !before ? "" : "\n") + block + "\n" : before.slice(0, start) + block + before.slice(end + END.length);
    const configPath = import_node_path15.default.join(options.home, `.${runtime}`, runtime === "codex" ? "hooks.json" : "settings.json");
    const originalConfig = readText(configPath);
    const config = record2(configPath);
    if (originalConfig !== readText(configPath)) throw new Error("configuration changed during preview");
    if (config.disableAllHooks === true) throw new Error(`hooks disabled for ${runtime}; preserve user settings`);
    const command2 = `${quote(process.execPath)} ${quote(entry(options.home))} hook --home ${quote(options.home)} --runtime ${runtime}`;
    const hooks = config.hooks ??= {};
    if (!isUnknownRecord(hooks)) throw new Error(`invalid hooks: ${configPath}`);
    const events = [...NOTICE_EVENTS];
    if (runtime === "claude") events.push("PreToolUse");
    for (const [event, groups] of Object.entries(hooks)) {
      if (!events.includes(event) && JSON.stringify(groups).includes("knowledge-loom/maintenance.cjs")) throw new Error("unexpected managed hook: " + event);
    }
    for (const event of events) {
      const previous = hooks[event] ?? [];
      if (!Array.isArray(previous)) throw new Error(`invalid ${event} hooks: ${configPath}`);
      let position = -1;
      const retained = previous.filter((group, index) => {
        if (!isUnknownRecord(group) || !Array.isArray(group.hooks)) return true;
        const owned = group.hooks.filter((hook2) => isUnknownRecord(hook2) && typeof hook2.command === "string" && hook2.command.includes("knowledge-loom/maintenance.cjs"));
        if (!owned.length) return true;
        const hook = owned[0];
        if (group.hooks.length !== 1 || !isUnknownRecord(hook) || hook.type !== "command" || typeof hook.command !== "string" || normalize(hook.command) !== command2 || Object.keys(hook).some((key) => !["command", "type", "timeout"].includes(key)) || Object.keys(group).some((key) => !["hooks", "matcher"].includes(key)) || group.matcher !== (event === "PreToolUse" ? "Read|Skill" : void 0) || hook.timeout !== (event === "PreToolUse" ? 120 : 10)) throw new Error(`custom hook conflict: ${configPath}`);
        if (position >= 0 && (!options.migrate || runtime === "codex")) throw new Error("duplicate managed hook");
        if (position < 0) position = index;
        return false;
      });
      retained.splice(position < 0 ? retained.length : position, 0, { ...event === "PreToolUse" ? { matcher: "Read|Skill" } : {}, hooks: [{ type: "command", command: command2, timeout: event === "PreToolUse" ? 120 : 10 }] });
      hooks[event] = retained;
    }
    if (runtime === "claude" && options.migrate && isUnknownRecord(config.enabledPlugins)) {
      for (const key of Object.keys(config.enabledPlugins)) if (key.split("@")[0] === "knowledge-loom") config.enabledPlugins[key] = false;
    }
    return [{ path: instructionPath, before, after }, { path: configPath, before: originalConfig, after: (0, import_node_util.isDeepStrictEqual)(config, JSON.parse(originalConfig || "{}")) ? originalConfig : JSON.stringify(config, null, 2) + "\n" }];
  });
}
async function setup(options, check2, trackWriter) {
  const preview = previewSetup(options);
  if (!options.apply) return preview;
  if (!options.source) throw new Error("setup --apply requires --source matching the existing installation");
  validateBundle(options.source);
  if (preview.plugins.codex.length) throw new Error("Codex plugin ownership: disable Knowledge Loom through its plugin manager, then rerun preview; native cache migration is unsupported");
  if ((preview.duplicates.length || preview.plugins.claude.length) && !options.migrate) throw new Error("duplicate ownership requires the previewed --migrate option");
  const changes = configuration(options);
  const snapshot = bindingSnapshot(options.home, changes);
  if (preview.hookReview.hash !== snapshot.hash || options.review !== void 0 && options.review !== snapshot.hash) throw new Error("hook review expired; repeat preview");
  const previous = import_node_path15.default.join(root(options.home), "runtimes.json");
  const registration = import_node_fs17.default.existsSync(previous) ? record2(previous) : {};
  if (registration.codexTrust !== void 0 && options.review !== preview.hookReview.hash) throw new Error("legacy trust requires --review with preview hookReview.hash");
  if (import_node_fs17.default.existsSync(previous) && !import_node_fs17.default.existsSync(import_node_path15.default.join(root(options.home), "configuring"))) {
    const receipt = registration;
    if (digest(previous) !== record2(import_node_path15.default.join(root(options.home), "state.json")).bindingsHash) throw new Error("runtime ownership changed");
    if (receipt.hookBindings && snapshot.hash !== receipt.hookBindings && options.review !== snapshot.hash) throw new Error("hook decisions changed; confirm --review with preview hookReview.hash");
    if (snapshot.hash !== receipt.hookBindings && !options.migrate) throw new Error("hook decisions changed; preview --migrate");
    const permissions = receipt.permissions;
    if (!isUnknownRecord(permissions)) throw new Error("runtime registration missing permissions");
    for (const change of changes) {
      if (import_node_fs17.default.existsSync(change.path) && permissions[change.path] !== permission(change.path)) throw new Error("permissions changed; preserve " + change.path);
      if (!options.migrate && change.before !== change.after) throw new Error("registration changed; review setup --migrate before applying");
    }
  }
  const current = import_node_path15.default.join(root(options.home), "current");
  const source = import_node_fs17.default.existsSync(current) ? import_node_fs17.default.realpathSync(current) : options.source;
  for (const installation of preview.installations) {
    if (installation.canonical.includes("/plugins/")) throw new Error(`plugin-linked skill requires owner migration: ${installation.path}`);
    if (fingerprint(installation.path) !== fingerprint(import_node_path15.default.join(source, "skills", import_node_path15.default.basename(installation.path)))) throw new Error(`local modification collision: ${installation.path}`);
  }
  const shared = import_node_path15.default.join(options.home, ".agents/skills");
  for (const change of changes) if (import_node_fs17.default.lstatSync(change.path, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`configuration symlink requires explicit owner migration: ${change.path}`);
  import_node_fs17.default.mkdirSync(shared, { recursive: true });
  for (const name of SKILLS) {
    const target = import_node_path15.default.join(shared, name);
    if (!import_node_fs17.default.lstatSync(target, { throwIfNoEntry: false })) import_node_fs17.default.cpSync(import_node_path15.default.join(source, "skills", name), target, { recursive: true });
  }
  const selected = clients(options.home, options.selected);
  const github = options.github ? githubGrant(root(options.home)) : void 0;
  const begin = () => beginConfiguration(root(options.home), changes, !!options.supervised, !!options.automatic, !!options.native, snapshot.hash, github);
  const existing = import_node_fs17.default.existsSync(previous) && !import_node_fs17.default.existsSync(import_node_path15.default.join(root(options.home), "configuring"));
  const started = existing ? void 0 : begin();
  if (!check2 || !trackWriter) throw new Error("setup requires installation ownership");
  const adoption = await check2();
  if (!["bootstrapped", "ready", "recovered"].includes(adoption.status)) throw new Error(`installation ${adoption.status}; setup has not configured routing`);
  const apply = started ?? begin();
  for (const runtime of selected) for (const name of SKILLS) {
    const target = import_node_path15.default.join(options.home, `.${runtime}/skills`, name);
    if (runtime === "codex" && !import_node_fs17.default.lstatSync(target, { throwIfNoEntry: false })) continue;
    import_node_fs17.default.mkdirSync(import_node_path15.default.dirname(target), { recursive: true });
    if (import_node_fs17.default.existsSync(target) && import_node_fs17.default.realpathSync(target) === import_node_fs17.default.realpathSync(import_node_path15.default.join(shared, name))) continue;
    if (import_node_fs17.default.lstatSync(target, { throwIfNoEntry: false })) {
      const backup = import_node_path15.default.join(root(options.home), "runtime-backups", import_node_path15.default.relative(options.home, target));
      if (import_node_fs17.default.lstatSync(backup, { throwIfNoEntry: false })) throw new Error(`backup collision: ${backup}`);
      import_node_fs17.default.mkdirSync(import_node_path15.default.dirname(backup), { recursive: true });
      import_node_fs17.default.renameSync(target, backup);
    }
    import_node_fs17.default.symlinkSync(import_node_path15.default.join(shared, name), target);
  }
  const finish = await apply(trackWriter);
  if (bindingSnapshot(options.home, changes).hash !== snapshot.hash) throw new Error("hook decisions changed during setup");
  atomicWriteText(previous, JSON.stringify({
    github,
    clients: selected,
    node: process.execPath,
    automatic: !!options.automatic,
    native: !!options.native,
    ...options.native ? { grant: registration.native === true && typeof registration.grant === "string" ? registration.grant : (0, import_node_crypto13.randomUUID)() } : {},
    hookBindings: snapshot.hash,
    permissions: Object.fromEntries(changes.map((change) => [change.path, permission(change.path)]))
  }));
  if (readText(entry(options.home)) !== launcher) throw new Error("external owner changed");
  probe(current, options.home);
  sealBindings(root(options.home), !!options.supervised);
  finish();
  return { ...preview, status: "configured", verification: "external-command-only; runtime smoke required" };
}
async function route(options, ports, releaseOnly = false) {
  if (options.operation === "read-only" && options.advisoryAssessment) throw new Error("read-only routes reject --advisory-assessment; keep the assessment in memory");
  const context = { cwd: ports.cwd ?? process.cwd(), registryPath: registryPath(options) };
  const pointer = import_node_path15.default.join(root(options.home), "current");
  const generation = () => import_node_fs17.default.lstatSync(pointer, { throwIfNoEntry: false, bigint: true })?.ctimeNs;
  const initial = generation();
  const inspect = () => inspectRelease(options.home, options.loadedVersion, (ports.now ?? Date.now)());
  const peerRelease = checkScope(options, context.cwd, inspect, isUnknownRecord(ports.hookInput) ? ports.hookInput : void 0);
  const vault = releaseOnly ? void 0 : options.id ? resolveId(options.id, context.registryPath) : options.selector ? resolveVault(options.selector, context) : resolveApplicableVault(context);
  if (!vault && options.mode === "project") return { release: { status: "not-applicable" }, vault: { status: "not-applicable" } };
  if (vault) validateAuthority(vault);
  const readOnly = options.operation === "read-only";
  const scope = { ...options, registry: context.registryPath };
  const pinned = initial ? import_node_fs17.default.realpathSync(pointer) : void 0;
  const id = pinned && import_node_path15.default.basename(pinned);
  const routing = instructions(options.home, options.runtime);
  if (!readOnly) {
    const loaded = pinned && options.loadedVersion ? peerRelease ?? inspect() : void 0;
    if (loaded && options.loadedVersion !== loaded.installedVersion) {
      return { runtime: options.runtime, release: loaded, vault: { status: "governance-required" }, instruction: "Reload the pinned generation before continuing." };
    }
    if (!vault || !options.session?.startsWith(options.runtime + "/") || !options.session.slice(options.runtime.length + 1).trim()) {
      throw new Error("governed route requires a selected vault and --session runtime/nonce");
    }
    if (id && (!options.session.startsWith(options.runtime + "/" + id + "/") || !options.session.slice(options.runtime.length + id.length + 2).trim())) throw new Error("installed release changed; renew governance with current generation");
    requireGovernance(vault, options.operation, scope);
    if (initial && initial / 1000000n > BigInt(options.governed.split(".")[0])) {
      throw new Error("installed release changed since governance review");
    }
  }
  if (readOnly || !vault) return operate(peerRelease ?? inspect());
  const changed = (release) => ({ runtime: options.runtime, release, vault: { root: vault.root, status: "governance-required" } });
  const maintenance = peerRelease ? { ...ports, deferActivation: true } : ports;
  return withInstallation({ command: "use", home: options.home, ...options.loadedVersion ? { loadedVersion: options.loadedVersion } : {} }, maintenance, async (check2) => {
    if (generation() !== initial) return changed(inspect());
    requireGovernance(loadVault(vault.root), options.operation, scope);
    const release = await check2();
    if (!release.advisories) return {
      runtime: options.runtime,
      release,
      vault: { root: vault.root, status: "maintenance-paused" },
      instruction: "Use read-only observation. Restore installation access, then review governance and retry."
    };
    if (release.status === "updated" || generation() !== initial) return changed(release);
    requireGovernance(loadVault(vault.root), options.operation, scope);
    return operate(release);
  });
  async function operate(release) {
    if (generation() !== initial) throw new Error("installation changed; repeat observation");
    const advisories = release.advisories ?? [];
    if (vault && advisories.length) {
      const governance = readOnly ? void 0 : governanceEvidence(vault, options.operation, scope, 0);
      const evidenceDigest = (0, import_node_crypto13.createHash)("sha256").update(JSON.stringify({ governance, registry: context.registryPath, session: options.session, root: vault.root, operation: options.operation, installed: release.installedVersion, loaded: release.loadedVersion, advisories })).digest("hex");
      const assessmentRequest = { root: vault.root, operation: options.operation, installedVersion: release.installedVersion, loadedVersion: release.loadedVersion, advisoryIds: advisories.map((advisory) => advisory.id), evidenceDigest };
      if (!options.advisoryAssessment) return { runtime: options.runtime, routing, generation: id, skillRoot: pinned ? import_node_path15.default.join(pinned, "skills") : void 0, release, assessmentRequest, vault: { root: vault.root, status: "advisory-assessment-required", operation: options.operation }, instruction: "Active authorized runtime must assess the verified advisories before this operation. Local reads remain available under the contract." };
      const assessment = record2(options.advisoryAssessment);
      if (assessment.root !== vault.root || assessment.evidenceDigest !== evidenceDigest || assessment.operation !== options.operation || assessment.installedVersion !== release.installedVersion || assessment.loadedVersion !== release.loadedVersion || !Array.isArray(assessment.advisoryIds) || JSON.stringify([...assessment.advisoryIds].sort()) !== JSON.stringify(advisories.map((advisory) => advisory.id).sort()) || typeof assessment.rationale !== "string" || !assessment.rationale.trim()) throw new Error("advisory assessment does not match this operation and release evidence");
      if (assessment.proceed !== true) return { runtime: options.runtime, release, vault: { root: vault.root, status: "advisory-paused", operation: options.operation }, assessment };
    }
    const observationOptions = { governance: scope, stateDir: import_node_path15.default.join(options.home, ".local/state/knowledge-loom"), ...ports.now ? { now: ports.now } : {} };
    const observation = vault ? options.operation === "sync" ? await synchronizeVault(vault, observationOptions) : await accessVault(vault, { ...observationOptions, statusOnly: readOnly }) : { status: "not-applicable" };
    return { runtime: options.runtime, release, vault: observation, routing, generation: id, skillRoot: pinned ? import_node_path15.default.join(pinned, "skills") : void 0, semanticReconciliation: "active-authorized-runtime", loadedInstructions: options.loadedVersion ?? "unknown" };
  }
}
function previewSetup(options) {
  const { home } = options;
  const installations = [".agents/skills", ".codex/skills", ".claude/skills"].flatMap((directory) => SKILLS.flatMap((name) => {
    const target = import_node_path15.default.join(home, directory, name);
    return import_node_fs17.default.lstatSync(target, { throwIfNoEntry: false }) ? [{ path: target, canonical: import_node_fs17.default.realpathSync(target) }] : [];
  }));
  const duplicates = installations.filter((installation) => !installation.path.startsWith(import_node_path15.default.join(home, ".agents/skills") + import_node_path15.default.sep) && installation.canonical !== installations.find((candidate) => candidate.path === import_node_path15.default.join(home, ".agents/skills", import_node_path15.default.basename(installation.path)))?.canonical);
  const plugins = pluginOwners(home, clients(home, options.selected));
  const changes = configuration(options);
  return {
    installations,
    duplicates,
    plugins,
    hookReview: bindingSnapshot(home, changes),
    status: "preview",
    owner: "shared-skills",
    automaticMaintenance: !!options.automatic,
    githubMetadata: !!options.github,
    ...options.github ? { githubPermission: "System curl receives the active gh credential for GitHub release metadata during manual checks and due checks on governed, non-read-only routes. Native background checks and supervised session exit checks each require separate enablement." } : {},
    nativeMaintenance: !!options.native,
    supervised: !!options.supervised,
    runtimes: Object.fromEntries(clients(home, options.selected).map((runtime) => [runtime, { version: "unknown", reload: "unknown", loadedVersion: "unknown", hookActivation: "unverified", instructionRoute: "user-level" }])),
    changes: changes.map(({ path: file, before, after }) => ({ path: file, changed: before !== after, proposed: after }))
  };
}
function checkScope(options, cwd, inspect, event) {
  const { home } = options;
  const receipt = import_node_path15.default.join(root(home), "runtimes.json");
  const managed = import_node_fs17.default.existsSync(receipt);
  const peerPreference = checkProject(home, cwd, managed && codexSession(options, event));
  if (!managed) return;
  const release = peerPreference ? inspect() : void 0;
  if (release ? release.status !== "read-only" : digest(receipt) !== record2(import_node_path15.default.join(root(home), "state.json")).bindingsHash) {
    throw new Error("runtime ownership changed");
  }
  checkRouting(home);
  return release;
}
async function toolHook(input, options, ports) {
  if (options.runtime !== "claude" || !isUnknownRecord(input.tool_input)) return {};
  const tool = input.tool_name;
  const toolInput = input.tool_input;
  if (tool !== "Read" && tool !== "Skill") return {};
  const cwd = typeof input.cwd === "string" ? input.cwd : ports.cwd ?? process.cwd();
  try {
    if (tool === "Skill") {
      if (!SKILLS.some((name) => name === toolInput.skill)) return {};
    } else {
      if (typeof toolInput.file_path !== "string") return {};
      const vault = resolveApplicableVault({ cwd, registryPath: registryPath(options) });
      if (!vault) return {};
      const file = import_node_path15.default.resolve(cwd, toolInput.file_path);
      if (!import_node_fs17.default.existsSync(file) || !isWithin(vault.root, import_node_fs17.default.realpathSync(file))) return {};
    }
    const result = await route({ ...options, operation: "read-only", mode: tool === "Skill" ? "skill" : "project" }, { ...ports, cwd, hookInput: input }, tool === "Skill");
    return { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: JSON.stringify(result) } };
  } catch (error) {
    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: `Knowledge Loom pre-access maintenance failed: ${error instanceof Error ? error.message : String(error)}` } };
  }
}
async function runRuntime(command2, args, ports = {}) {
  const options = { home: import_node_os7.default.homedir(), apply: false, migrate: false, runtime: "codex", mode: "project", operation: "read-only" };
  const seen = /* @__PURE__ */ new Set();
  for (let index = 0; index < args.length; index++) {
    const flag = args[index];
    if (seen.has(flag)) throw new Error("duplicate option: " + flag);
    seen.add(flag);
    if (flag === "--github-metadata" && command2 === "setup") {
      options.github = true;
      continue;
    }
    if (flag === "--wait-idle" && command2 === "setup") {
      options.waitIdle = true;
      continue;
    }
    if (flag === "--native-maintain" && command2 === "setup") {
      options.native = true;
      continue;
    }
    if (flag === "--auto-maintain" && command2 === "setup") {
      options.automatic = true;
      continue;
    }
    if (flag === "--supervised" && command2 === "setup") {
      options.supervised = true;
      continue;
    }
    if (flag === "--apply") {
      options.apply = true;
      continue;
    }
    if (flag === "--migrate") {
      options.migrate = true;
      continue;
    }
    const value = args[++index];
    if (!value || value.startsWith("--")) throw new Error(`missing value: ${flag}`);
    if (flag === "--home") options.home = import_node_fs17.default.realpathSync(value);
    else if (flag === "--review" && command2 === "setup") options.review = value;
    else if (flag === "--source") options.source = import_node_path15.default.resolve(value);
    else if (flag === "--runtime") {
      if (value !== "codex" && value !== "claude") throw new Error("runtime must be codex or claude");
      options.runtime = value;
    } else if (flag === "--mode") {
      if (value !== "project" && value !== "skill") throw new Error("mode must be project or skill");
      options.mode = value;
    } else if (flag === "--selector" || flag === "--id") {
      if (options.id || options.selector) throw new Error("choose one selector");
      if (flag === "--id") options.id = value;
      else options.selector = value;
    } else if (flag === "--session") options.session = value;
    else if (flag === "--governed") options.governed = value;
    else if (flag === "--registry") options.registry = value;
    else if (flag === "--operation") {
      if (value !== "access" && value !== "sync" && value !== "read-only") throw new Error("specify one operation: access, read-only or sync");
      options.operation = value;
    } else if (flag === "--advisory-assessment") options.advisoryAssessment = value;
    else if (flag === "--resolution") options.resolution = value;
    else if (flag === "--loaded-version") options.loadedVersion = value;
    else throw new Error(`unknown option: ${flag}`);
  }
  if (process.env.KNOWLEDGE_LOOM_READ_ONLY === "1" && (options.operation !== "read-only" || command2 === "setup" && options.apply))
    throw new Error("read-only session");
  options.home = import_node_fs17.default.realpathSync(options.home);
  assertHomeDirectories(options.home);
  if (seen.has("--operation") && options.operation === "read-only" && command2 !== "route" && command2 !== "hook") throw new Error("read-only operation requires route or hook");
  if (options.resolution && options.operation !== "sync") throw new Error("resolution requires --operation sync");
  if (seen.has("--runtime")) options.selected = options.runtime;
  if (command2 === "runtime-status") {
    const installed = inspectRelease(options.home, void 0, Date.now());
    if (installed.status === "read-only") {
      checkRouting(options.home);
      clients(options.home, options.selected);
      checkProject(options.home, ports.cwd ?? process.cwd(), codexSession(options));
    }
    const configured = installed.status === "read-only";
    const automaticMaintenance = configured && "supervised" in installed && !!installed.supervised && record2(import_node_path15.default.join(root(options.home), "runtimes.json")).automatic === true;
    const nativeMaintenance = configured && record2(import_node_path15.default.join(root(options.home), "runtimes.json")).native === true;
    const grant = configured && record2(import_node_path15.default.join(root(options.home), "runtimes.json")).github;
    const githubMetadata = typeof grant === "string" && grant === githubGrant(root(options.home));
    return { githubMetadata, nativeMaintenance, status: configured ? "configured" : "routing-incomplete", automaticMaintenance, runtimeExecution: "requires smoke verification", installed, projectOverrides: "unverified", loadedInstructions: "unknown" };
  }
  if (command2 === "setup") {
    if (options.native && options.supervised) throw new Error("choose one maintenance mode");
    if (options.automatic && !options.supervised) throw new Error("--auto-maintain requires --supervised");
    if (!options.apply) return setup(options);
    const lock = import_node_path15.default.join(root(options.home), "setup.git");
    import_node_fs17.default.mkdirSync(root(options.home), { recursive: true });
    if (!import_node_fs17.default.existsSync(import_node_path15.default.join(lock, "HEAD")) && (0, import_node_child_process12.spawnSync)("git", ["init", "--bare", lock], { timeout: 1e4 }).status !== 0) throw new Error("cannot initialize setup lock");
    if (!options.source) throw new Error("setup requires source");
    const source = options.source;
    const locked = await withVaultLock(lock, () => withInstallation({
      command: "bootstrap",
      home: options.home,
      source,
      targets: [import_node_path15.default.join(options.home, ".agents/skills")],
      bootstrapRunner: process.argv[1],
      setup: true,
      migrate: options.migrate,
      nativeSetup: !!options.native || !!options.waitIdle
    }, {}, (check2, trackWriter) => setup(options, check2, trackWriter)));
    if (!locked.acquired) throw new Error("setup busy; retry after the other installer finishes");
    return locked.value;
  }
  if (command2 === "route" || command2 === "hook") {
    const file = import_node_path15.default.join(root(options.home), "runtimes.json");
    if (import_node_fs17.default.existsSync(file) && !clients(options.home).includes(options.runtime)) throw new Error("runtime is outside the approved installation");
  }
  if (command2 === "route") return route(options, ports);
  if (command2 === "hook") {
    const input = ports.hookInput ?? JSON.parse(import_node_fs17.default.readFileSync(0, "utf8") || "{}");
    if (isUnknownRecord(input) && input.hook_event_name === "PreToolUse") return toolHook(input, options, ports);
    if (!isUnknownRecord(input) || !NOTICE_EVENTS.some((event) => event === input.hook_event_name)) return {};
    const cwd = typeof input.cwd === "string" ? input.cwd : ports.cwd ?? process.cwd();
    const inspect = () => inspectRelease(options.home, void 0, Date.now());
    const peerRelease = checkScope(options, cwd, inspect, input);
    const notice = applicabilityNotice(cwd, registryPath(options));
    if (input.hook_event_name === "UserPromptSubmit") return notice ? { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: notice } } : {};
    const registration = import_node_path15.default.join(root(options.home), "runtimes.json");
    if (!peerRelease && process.env.KNOWLEDGE_LOOM_READ_ONLY !== "1" && !seen.has("--operation") && import_node_fs17.default.existsSync(registration) && record2(registration).native === true) {
      const installed = inspect();
      if ("skillRoot" in installed && installed.skillRoot && (installed.freshness !== "cached" || installed.preparedVersion)) {
        const job = (0, import_node_child_process12.spawn)(process.execPath, [
          import_node_path15.default.resolve(installed.skillRoot, "../managed/maintenance.cjs"),
          "use",
          "--home",
          options.home,
          "--after-start",
          digest(registration)
        ], { cwd, detached: true, stdio: "ignore" });
        job.on("error", () => console.error("Native maintenance deferred until next start"));
        job.unref();
      }
    }
    const routing = instructions(options.home, options.runtime);
    return { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: notice ? `${routing}
${notice}` : routing } };
  }
  throw new Error("unknown runtime command");
}

// src/maintenance/runner.ts
async function main() {
  const [command2, ...args] = process.argv.slice(2);
  if (command2 === "--probe") {
    if (args[0]) checkRouting(args[0]);
    console.log(ABI);
    return;
  }
  const ports = { executable: import_node_fs18.default.readFileSync(__filename) };
  if (["setup", "route", "hook", "runtime-status"].includes(command2 ?? "")) {
    for (; ; ) {
      try {
        console.log(JSON.stringify(await runRuntime(command2, args, ports), null, 2));
        return;
      } catch (error) {
        if (command2 !== "setup" || !args.includes("--native-maintain") && !args.includes("--wait-idle") || !(error instanceof Error) || !/^(native clients busy or unknown|active session;|setup busy;|installation busy;)/.test(error.message)) throw error;
        console.error("Waiting for an idle maintenance window. Cancel to defer.");
        await (0, import_promises2.setTimeout)(15e3);
      }
    }
  }
  if (command2 === "--help") {
    console.log("maintenance setup --source PATH [--home PATH] [--apply] [--migrate] [--runtime codex|claude] [--supervised [--auto-maintain] | --native-maintain] [--github-metadata] [--review HASH] [--wait-idle]\nmaintenance session [--read-only] -- CLIENT [ARGS...]\nmaintenance runtime-status [--home PATH]\nmaintenance route --runtime codex|claude --mode skill|project [--selector PATH | --id ID] [--session RUNTIME/NONCE --governed EVIDENCE] [--registry PATH] [--home PATH] [--loaded-version VERSION] [--operation access|read-only|sync] [--resolution PATH] [--advisory-assessment PATH]\nmaintenance bootstrap --source PATH --target PATH [--target PATH] [--home PATH]\nmaintenance status|use [--home PATH] [--loaded-version VERSION] [--pin VERSION|none]");
    return;
  }
  if (command2 !== "bootstrap" && command2 !== "status" && command2 !== "use") throw new Error("expected bootstrap, status, or use; see --help");
  const options = { command: command2, home: import_node_os8.default.homedir(), bootstrapRunner: process.argv[1] };
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (!value) throw new Error(`missing value: ${flag}`);
    if (flag === "--home") options.home = value;
    else if (flag === "--resume-start" && command2 === "use") {
      options.afterStart = value;
      options.resumeStart = true;
    } else if (flag === "--after-start" && command2 === "use") options.afterStart = value;
    else if (flag === "--after-session" && command2 === "use") options.afterSession = value;
    else if (flag === "--source") options.source = value;
    else if (flag === "--target") (options.targets ??= []).push(value);
    else if (flag === "--pin") options.pin = value;
    else if (flag === "--loaded-version") options.loadedVersion = value;
    else throw new Error(`unknown option: ${flag}`);
  }
  if (command2 === "status") {
    console.log(JSON.stringify(inspectRelease(options.home, options.loadedVersion, Date.now()), null, 2));
    return;
  }
  const checkScope2 = () => checkProject(import_node_fs18.default.realpathSync(options.home), process.cwd());
  if (command2 === "use" && process.env.KNOWLEDGE_LOOM_READ_ONLY === "1") throw new Error("read-only session");
  if (command2 === "use") checkScope2();
  const run = () => maintain(options, command2 === "use" ? { ...ports, checkScope: checkScope2 } : ports);
  const root2 = import_node_path16.default.join(options.home, ".local/share/knowledge-loom");
  const receipt = import_node_path16.default.join(root2, "runtimes.json");
  const background = options.afterStart !== void 0 && !options.resumeStart;
  const job = background ? admitNativeJob(receipt) : void 0;
  if (background && job === void 0) return;
  try {
    let result = await run();
    while (background && (result.status === "busy" || result.waitingForIdle)) {
      await (0, import_promises2.setTimeout)(15e3);
      if (digest(receipt) !== options.afterStart) throw new Error("native authorization changed");
      if (result.waitingForIdle) {
        if (!nativeIdle()) continue;
        const fd2 = admitWriter(root2);
        if (fd2 === void 0) continue;
        import_node_fs18.default.closeSync(fd2);
      }
      result = await run();
    }
    console.log(JSON.stringify(result, null, 2));
    if (["failed", "backoff", "busy", "not-bootstrapped"].includes(result.status)) process.exitCode = 1;
  } finally {
    if (job !== void 0) import_node_fs18.default.closeSync(job);
  }
}
main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
