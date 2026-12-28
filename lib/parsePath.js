var parseNumbers = require('svg-numbers')
var parseCommand = require('./parseCommand')

var COMMAND_GROUP_REGEX = /([MZLHVCSQTAZ])([^MZLHVCSQTAZ]*)/ig

module.exports = function parsePath (input) {
  var firstCommand = true
  var commands = []
  var concat = function (newCommands) {
    var spliceCommands = Array.prototype.splice.bind(commands, commands.length, 0)
    spliceCommands.apply(commands, newCommands)
  }
  var i=0
  input
    .replace(/^[ \t\r\n]*/, '')
    .replace(COMMAND_GROUP_REGEX, function(match, command, args, offset) {
      i += match.length
      if (command.toUpperCase() === 'A') args = separateArcFlags(args)
      concat(parseCommand(command, parseNumbers(args)))
      if (firstCommand && commands[0] != null) {
        if (commands[0].type !== 'M') {
          throwSyntaxError("Unexpected command '" + commands[0].type
                           + "', expected first command to be 'M'.")
        }
        commands[0].relative = false // first moveto is always absolute
        firstCommand = false
      }
    })
  return commands
}

// Arc flags each consume one digit, even in compact paths such as 0 0110 20.
function separateArcFlags (args) {
  var index = 0
  return args.replace(/[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/ig, function (token) {
    var parts = []
    while ((index === 3 || index === 4) && /^[01]/.test(token)) {
      parts.push(token.charAt(0))
      token = token.slice(1)
      index++
    }
    if (token) {
      parts.push(token)
      index = (index + 1) % 7
    }
    return parts.join(' ')
  })
}

function throwSyntaxError (message, partial) {
  var error = new SyntaxError(message)
  error.partial = partial
  throw error
}
