/**
 * RuleSet
 * --------
 * Orchestrates a collection of validation rules.
 * Each rule is responsible for validating and transforming a single field.
 *
 * The RuleSet:
 *  - Executes all rules
 *  - Collects validation errors (does NOT throw)
 *  - Returns transformed data
 *  - Provides an HTTP-friendly response object
 */

"use strict";

// -------------------------
// Rule ტიპ imports
// -------------------------

const BooleanRule = require("./types/booleanRule.js");
const CompareRule = require("./types/compareRule.js");
const DateRule = require("./types/dateRule.js");
const EmailRule = require("./types/emailRule.js");
const EnumeratedRule = require("./types/enumeratedRule.js");
const FloatRule = require("./types/floatRule.js");
const IntegerRule = require("./types/integerRule.js");
const IPV4Rule = require("./types/IPV4Rule.js");
const IPV6Rule = require("./types/ipv6Rule.js");
const JWTRule = require("./types/jwtRule.js");
const NumberRule = require("./types/numberRule.js");
const PasswordRule = require("./types/passwordRule.js");
const PhoneRule = require("./types/phoneRule.js");
const RegExRule = require("./types/regExRule.js");
const StringRule = require("./types/stringRule.js");
const TimeRule = require("./types/timeRule.js");
const TimestampRule = require("./types/timestampRule.js");

class RuleSet {
  /**
   * Internal collection of rules
   * @type {Array<AbstractRule>}
   * @private
   */
  _rules = [];

  /**
   * Creates a new RuleSet and invokes define()
   */
  constructor() {
    this.define();
  }

  /**
   * Adds a rule to the RuleSet
   * @param {AbstractRule} rule
   * @returns {AbstractRule}
   */
  add(rule) {
    this._rules.push(rule);
    return rule;
  }

  /**
   * Must be implemented by subclasses to define rules
   * @throws {Error}
   */
  define() {
    throw new Error(
      `"${this.constructor.name}.define" method must be implemented`
    );
  }

  // -------------------------
  // Rule Builders
  // -------------------------

  boolean(key) {
    return this.add(new BooleanRule(key));
  }

  compare(key, compareKey) {
    return this.add(new CompareRule(key, compareKey));
  }

  date(key) {
    return this.add(new DateRule(key));
  }

  email(key) {
    return this.add(new EmailRule(key));
  }

  enumerated(key, values = []) {
    return this.add(new EnumeratedRule(key, values));
  }

  float(key) {
    return this.add(new FloatRule(key));
  }

  integer(key) {
    return this.add(new IntegerRule(key));
  }

  IPV4(key) {
    return this.add(new IPV4Rule(key));
  }

  IPV6(key) {
    return this.add(new IPV6Rule(key));
  }

  jwt(key) {
    return this.add(new JWTRule(key));
  }

  number(key) {
    return this.add(new NumberRule(key));
  }

  password(key) {
    return this.add(new PasswordRule(key));
  }

  phone(key) {
    return this.add(new PhoneRule(key));
  }

  regEx(key, pattern) {
    return this.add(new RegExRule(key, pattern));
  }

  string(key) {
    return this.add(new StringRule(key));
  }

  time(key) {
    return this.add(new TimeRule(key));
  }

  timestamp(key) {
    return this.add(new TimestampRule(key));
  }

  // -------------------------
  // Validation Execution
  // -------------------------

  /**
   * Executes all rules against the provided data object.
   *
   * - Does NOT throw errors
   * - Collects all validation errors
   * - Applies transformations and default values
   *
   * @param {Object} data - Input data object
   * @returns {Object} result
   * @returns {number} result.statusCode - 200 if valid, 400 if errors exist
   * @returns {Object} result.data - Transformed/sanitized data
   * @returns {Array<string>} result.errors - List of validation error messages
   */
  check(data = {}) {
    const errors = [];
    const output = { ...data };

    // Validate input type
    if (typeof data !== "object" || data === null) {
      return {
        statusCode: 400,
        data: {},
        errors: ["Input must be a valid object"],
      };
    }

    for (const rule of this._rules) {
      try {
        // Each rule returns a transformed value OR undefined
        const value = rule.check(output);

        // Only assign if value is defined (preserves optional fields)
        if (value !== undefined) {
          output[rule._key] = value;
        }
      } catch (err) {
        const message =
          err && err.message ? err.message : `Invalid value for "${rule._key}"`;

        errors.push(message);
      }
    }

    return {
      statusCode: errors.length > 0 ? 400 : 200,
      data: output,
      errors,
    };
  }
}

module.exports = RuleSet;
