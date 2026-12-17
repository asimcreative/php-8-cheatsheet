# PHP 8 Cheat Sheet

PHP 8.0 to 8.4 features with tiny examples, plus common string and array functions, OOP and error handling.

Searchable version with instant search, filters and copy buttons: **https://asimcreative.github.io/php-8-cheatsheet/**

Examples are verified with PHP 8.3: every snippet is linted and run, and the output shown is the real output. Entries marked **PHP 8.4+** need PHP 8.4 or newer and are not run by the test suite.

> This file is built from `data/php.json` by `npm run build`. Edit the JSON, not this file.

## Contents

- [PHP 8.0](#php-80) (20)
- [PHP 8.1](#php-81) (14)
- [PHP 8.2](#php-82) (11)
- [PHP 8.3](#php-83) (11)
- [PHP 8.4](#php-84) (12)
- [Strings](#strings) (18)
- [Arrays](#arrays) (18)
- [OOP](#oop) (13)
- [Errors and exceptions](#errors-and-exceptions) (11)

## PHP 8.0

Released November 2020: named arguments, match, nullsafe, union types, attributes.

<a id="named-arguments"></a>

### Named arguments

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#named-arguments)</sub>

Pass arguments by parameter name, in any order, and skip optional ones you do not need.

```php
function makeUser(string $name, int $age = 0, bool $admin = false): string
{
    return "$name ($age)" . ($admin ? ' admin' : '');
}

echo makeUser('Asim', admin: true), "\n";
echo str_pad(string: '7', length: 3, pad_string: '0', pad_type: STR_PAD_LEFT);
```

Output:

```text
Asim (0) admin
007
```

- Positional arguments must come before named ones.
- Parameter names become part of your public API: renaming a parameter can break callers.
- Works with internal functions too, using the names from the PHP manual.

<a id="match-expression"></a>

### match expression

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#match-expression)</sub>

A `switch` that returns a value, compares with `===` and never falls through.

```php
$status = 404;

echo match (true) {
    $status >= 500 => 'server error',
    $status >= 400 => 'client error',
    default => 'ok',
}, "\n";

echo match ($status) {
    200, 201 => 'success',
    404 => 'not found',
    default => 'other',
};
```

Output:

```text
client error
not found
```

- Comparison is strict: `match ('1') { 1 => ... }` does not match.
- A value with no matching arm and no `default` throws `UnhandledMatchError`.
- Each arm is a single expression. Use a function call (or `throw`) when you need more.

<a id="nullsafe-operator"></a>

### Nullsafe operator ?-\>

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#nullsafe-operator)</sub>

Call a method or read a property only when the left side is not null; otherwise the whole chain is null.

```php
class Address
{
    public function __construct(public ?string $city = null) {}
}

class User
{
    public function __construct(public ?Address $address = null) {}
}

$withCity = new User(new Address('Lahore'));
$noAddress = new User();

var_dump($withCity->address?->city);
var_dump($noAddress->address?->city);
```

Output:

```text
string(6) "Lahore"
NULL
```

- Short-circuits: once a link is null, the rest of the chain (including method arguments) is not evaluated.
- Read only: `$user?->name = 'x'` is a compile error.
- Unlike `??`, it does not suppress "undefined variable" or "undefined property" warnings.

<a id="constructor-promotion"></a>

### Constructor property promotion

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#constructor-promotion)</sub>

Declare and assign properties straight from the constructor signature.

```php
class Point
{
    public function __construct(
        public int $x = 0,
        public int $y = 0,
        private string $label = 'origin',
    ) {}

    public function label(): string
    {
        return $this->label;
    }
}

$p = new Point(3, 4);
echo "$p->x,$p->y ", $p->label();
```

Output:

```text
3,4 origin
```

- Only allowed in constructors, and not in abstract constructors or interfaces.
- Promoted and normal parameters can be mixed. Variadic parameters cannot be promoted.
- Trailing commas in parameter lists are allowed since 8.0, which keeps diffs clean.

<a id="union-types"></a>

### Union types

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#union-types)</sub>

Accept or return one of several types: `int|string`, `array|false`, `Foo|null`.

```php
function formatId(int|string $id): string
{
    return is_int($id) ? sprintf('#%05d', $id) : strtoupper($id);
}

echo formatId(42), ' ', formatId('ab-1');
```

Output:

```text
#00042 AB-1
```

- `?Foo` is shorthand for `Foo|null`, but `?` cannot be combined with other union members.
- `void` cannot be part of a union. Duplicate or redundant types (`int|INT`, `object|Foo`) are compile errors.
- `false` is allowed as a union member (`int|false`), the pattern many internal functions use.

<a id="mixed-type"></a>

### mixed type

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#mixed-type)</sub>

Explicitly say "any value", including null. Useful where a type was previously left out on purpose.

```php
function describe(mixed $value): string
{
    return get_debug_type($value);
}

echo describe(1), ' ', describe(null), ' ', describe([1]), ' ', describe(new ArrayObject());
```

Output:

```text
int null array ArrayObject
```

- `mixed` already includes null, so `?mixed` is an error.
- A child class may narrow a `mixed` return type, but not widen a parameter beyond it.

<a id="get-debug-type"></a>

### get\_debug\_type()

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#get-debug-type)</sub>

The type name as you would write it in a type declaration: `int`, `float`, `null`, or the class name.

```php
$values = [1, 1.5, 'a', true, null, [], new DateTime()];

echo implode(' ', array_map('get_debug_type', $values)), "\n";
echo implode(' ', array_map('gettype', $values));
```

Output:

```text
int float string bool null array DateTime
integer double string boolean NULL array object
```

- `gettype()` returns legacy names like `double`, `boolean` and `NULL`; prefer `get_debug_type()` in error messages.
- Anonymous classes report as `class@anonymous`.

<a id="static-return-type"></a>

### static return type

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#static-return-type)</sub>

Return "an instance of the class this was called on", ideal for fluent APIs and named constructors.

```php
class Model
{
    public static function make(): static
    {
        return new static();
    }
}

class Post extends Model {}

echo get_class(Post::make());
```

Output:

```text
Post
```

- Only valid as a return type, not for parameters or properties.

<a id="throw-expression"></a>

### throw as an expression

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#throw-expression)</sub>

Use `throw` inside `??`, `?:`, ternaries and arrow functions.

```php
function requireKey(array $config, string $key): string
{
    return $config[$key] ?? throw new InvalidArgumentException("Missing $key");
}

try {
    requireKey(['APP_ENV' => 'local'], 'APP_KEY');
} catch (InvalidArgumentException $e) {
    echo $e->getMessage();
}
```

Output:

```text
Missing APP_KEY
```

<a id="attributes"></a>

### Attributes #\[...\]

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#attributes)</sub>

Structured metadata on classes, methods, properties, parameters and constants, read through Reflection.

```php
#[Attribute(Attribute::TARGET_METHOD)]
final class Route
{
    public function __construct(public string $path, public string $method = 'GET') {}
}

class PostController
{
    #[Route('/posts', method: 'POST')]
    public function store(): void {}
}

$method = new ReflectionMethod(PostController::class, 'store');
foreach ($method->getAttributes(Route::class) as $attribute) {
    $route = $attribute->newInstance();
    echo "$route->method $route->path";
}
```

Output:

```text
POST /posts
```

- Attributes do nothing on their own. Code (a framework, a test runner) has to read them with Reflection.
- The attribute class is only loaded and validated when `newInstance()` is called.
- Built-in attributes include `#[\Attribute]`, `#[\ReturnTypeWillChange]` (8.1), `#[\AllowDynamicProperties]`, `#[\SensitiveParameter]` (8.2), `#[\Override]` (8.3) and `#[\Deprecated]` (8.4).

<a id="str-contains-starts-ends"></a>

### str\_contains(), str\_starts\_with(), str\_ends\_with()

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#str-contains-starts-ends)</sub>

Readable substring checks that return a plain bool, no more `strpos() !== false`.

```php
$url = 'https://www.asimsaleem.dev/blog';

var_dump(str_contains($url, 'asimsaleem'));
var_dump(str_starts_with($url, 'https://'));
var_dump(str_ends_with($url, '.php'));
var_dump(str_contains($url, ''));
```

Output:

```text
bool(true)
bool(true)
bool(false)
bool(true)
```

- All three are case-sensitive and byte-based. Lowercase both sides (or use `stripos()`) for case-insensitive checks.
- An empty needle always returns `true`.

<a id="non-capturing-catch"></a>

### Catch without a variable

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#non-capturing-catch)</sub>

Leave out the exception variable when you do not use it.

```php
try {
    intdiv(1, 0);
} catch (DivisionByZeroError) {
    echo 'Cannot divide by zero';
}
```

Output:

```text
Cannot divide by zero
```

<a id="class-on-objects"></a>

### $object::class

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#class-on-objects)</sub>

Get the class name from an object, the same as `get_class($object)`.

```php
$date = new DateTimeImmutable();
echo $date::class;
```

Output:

```text
DateTimeImmutable
```

- On a non-object it throws a `TypeError`.

<a id="weakmap"></a>

### WeakMap

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#weakmap)</sub>

A map keyed by objects that does not keep them alive: entries disappear when the object is destroyed.

```php
$cache = new WeakMap();
$user = new stdClass();

$cache[$user] = 'expensive result';
echo count($cache), "\n";

unset($user);
echo count($cache);
```

Output:

```text
1
0
```

- Good for per-object caches without memory leaks in long-running workers.
- Keys must be objects.

<a id="stringable"></a>

### Stringable interface

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#stringable)</sub>

Every class with `__toString()` implements `Stringable` automatically, so you can type against it.

```php
class Money
{
    public function __construct(private int $cents) {}

    public function __toString(): string
    {
        return number_format($this->cents / 100, 2);
    }
}

function show(Stringable|string $value): string
{
    return "[$value]";
}

echo show(new Money(12345)), "\n";
var_dump(new Money(1) instanceof Stringable);
```

Output:

```text
[123.45]
bool(true)
```

<a id="string-number-comparison"></a>

### Saner string to number comparison

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#string-number-comparison)</sub>

Comparing a number with a non-numeric string now compares as strings, so `0 == "foo"` is false.

```php
var_dump(0 == 'foo');    // true before PHP 8
var_dump('1' == '01');   // both numeric: compared as numbers
var_dump(100 == '1e2');
var_dump('abc' == 0);
var_dump(null == false);
```

Output:

```text
bool(false)
bool(true)
bool(true)
bool(false)
bool(true)
```

- Numeric strings still compare numerically. Use `===` when you mean "same type and value".

<a id="saner-numeric-strings"></a>

### Saner numeric strings

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#saner-numeric-strings)</sub>

Trailing whitespace is now numeric, and arithmetic on non-numeric strings throws `TypeError`.

```php
var_dump(is_numeric('42 '));   // false before PHP 8
var_dump(is_numeric(' 42'));
var_dump('42 ' + 1);

try {
    echo 'abc' * 2;
} catch (TypeError $e) {
    echo $e->getMessage();
}
```

Output:

```text
bool(true)
bool(true)
int(43)
Unsupported operand types: string * int
```

- Leading-numeric strings like `"5 apples"` still work in arithmetic but raise a warning ("A non-numeric value encountered").

<a id="stable-sorting"></a>

### Stable sorting

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#stable-sorting)</sub>

All sort functions keep the original order of elements that compare equal.

```php
$people = [
    ['name' => 'Sara', 'age' => 30],
    ['name' => 'Ali', 'age' => 25],
    ['name' => 'Omar', 'age' => 30],
    ['name' => 'Hina', 'age' => 25],
];

usort($people, fn ($a, $b) => $a['age'] <=> $b['age']);
echo implode(', ', array_column($people, 'name'));
```

Output:

```text
Ali, Hina, Sara, Omar
```

- Ali stays before Hina and Sara before Omar, because that was their original order.

<a id="value-errors-internal"></a>

### Internal functions throw on invalid arguments

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#value-errors-internal)</sub>

Many built-in functions now throw `TypeError` or `ValueError` instead of warning and returning null.

```php
try {
    str_repeat('x', -1);
} catch (ValueError $e) {
    echo get_class($e), ': ', $e->getMessage(), "\n";
}

try {
    strlen([]);
} catch (TypeError $e) {
    echo get_class($e), ': ', $e->getMessage();
}
```

Output:

```text
ValueError: str_repeat(): Argument #2 ($times) must be greater than or equal to 0
TypeError: strlen(): Argument #1 ($string) must be of type string, array given
```

<a id="jit"></a>

### JIT compiler

<sub>PHP 8.0+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#jit)</sub>

OPcache can compile hot code to machine code. Big wins for CPU-heavy work, small ones for typical web requests.

```ini
; php.ini
opcache.enable=1
opcache.enable_cli=1
opcache.jit=tracing
opcache.jit_buffer_size=64M
```

- In PHP 8.0 to 8.3 the JIT stays off until `opcache.jit_buffer_size` is above 0 (default 0). Since 8.4 the buffer defaults to 64M and `opcache.jit` defaults to `disable`, so set `opcache.jit` explicitly.
- Check it with `opcache_get_status()['jit']` or `php -i | grep -i jit`.

## PHP 8.1

Released November 2021: enums, readonly properties, first-class callables, fibers.

<a id="enums-pure"></a>

### Enums (pure)

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#enums-pure)</sub>

A closed set of named values that are real objects, with methods and exhaustive `match`.

```php
enum Suit
{
    case Hearts;
    case Spades;

    public function color(): string
    {
        return match ($this) {
            Suit::Hearts => 'Red',
            Suit::Spades => 'Black',
        };
    }
}

$suit = Suit::Hearts;
echo $suit->name, ' is ', $suit->color(), "\n";
var_dump($suit === Suit::Hearts);
var_dump($suit instanceof UnitEnum);
```

Output:

```text
Hearts is Red
bool(true)
bool(true)
```

- Each case is a singleton, so compare with `===`.
- Enums cannot be created with `new`, cannot have properties and cannot be extended.
- Enum objects cannot be array keys. Use `->name` or `->value` as the key instead.

<a id="enums-backed"></a>

### Backed enums: from(), tryFrom(), cases()

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#enums-backed)</sub>

Give each case an `int` or `string` value to store in a database or send over JSON.

```php
enum Status: string
{
    case Draft = 'draft';
    case Published = 'published';

    public function label(): string
    {
        return ucfirst($this->value);
    }
}

echo Status::from('draft')->label(), "\n";
var_dump(Status::tryFrom('archived'));
echo implode(', ', array_column(Status::cases(), 'value')), "\n";
echo json_encode(['status' => Status::Published]);
```

Output:

```text
Draft
NULL
draft, published
{"status":"published"}
```

- `from()` throws `ValueError` for an unknown value; `tryFrom()` returns null.
- Backing type must be `int` or `string`, and every case needs a unique value.
- Backed enums serialize to their value in `json_encode()`. Pure enums cannot be JSON encoded.

<a id="enums-interfaces-constants"></a>

### Enum interfaces, constants and static methods

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#enums-interfaces-constants)</sub>

Enums can implement interfaces, declare constants (including aliases to cases) and static helpers.

```php
interface HasLabel
{
    public function label(): string;
}

enum Size: int implements HasLabel
{
    case Small = 1;
    case Large = 2;

    const DEFAULT = self::Small;

    public static function fromLabel(string $label): self
    {
        foreach (self::cases() as $case) {
            if ($case->label() === $label) {
                return $case;
            }
        }
        throw new ValueError("Unknown size $label");
    }

    public function label(): string
    {
        return strtolower($this->name);
    }
}

echo Size::DEFAULT->label(), ' ', Size::fromLabel('large')->value;
```

Output:

```text
small 2
```

- Enums may use traits as long as the trait has no properties.

<a id="readonly-properties"></a>

### readonly properties

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#readonly-properties)</sub>

A property that can be written once, from inside the class, and never changed again.

```php
final class Money
{
    public function __construct(
        public readonly int $amount,
        public readonly string $currency,
    ) {}

    public function add(int $amount): static
    {
        return new static($this->amount + $amount, $this->currency);
    }
}

$price = new Money(500, 'PKR');
$total = $price->add(250);
echo $total->amount, ' ', $total->currency, "\n";

try {
    $price->amount = 1;
} catch (Error $e) {
    echo $e->getMessage();
}
```

Output:

```text
750 PKR
Cannot modify readonly property Money::$amount
```

- Must be typed, and cannot have a default value (use a promoted constructor parameter instead).
- Readonly is shallow: an object stored in a readonly property can still change internally.
- Cloning copies the values. Since 8.3 you can reinitialize readonly properties inside `__clone()`.

<a id="first-class-callables"></a>

### First-class callable syntax

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#first-class-callables)</sub>

Turn any function or method into a `Closure` with `name(...)`.

```php
$upper = strtoupper(...);
echo $upper('php'), "\n";

class Slugger
{
    public function slug(string $text): string
    {
        return strtolower(str_replace(' ', '-', $text));
    }
}

$slug = (new Slugger())->slug(...);
echo implode(',', array_map($slug, ['Hello World', 'PHP 8'])), "\n";
echo get_class($slug);
```

Output:

```text
PHP
hello-world,php-8
Closure
```

- Works with `func(...)`, `$obj->method(...)`, `Foo::method(...)` and `$closure(...)`.
- Unlike string callables, scope and visibility are checked where the closure is created, and static analysers understand it.
- Cannot be combined with the nullsafe operator: `$obj?->method(...)` is a compile error.

<a id="new-in-initializers"></a>

### new in initializers

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#new-in-initializers)</sub>

Use `new` in parameter defaults, static variables, global constants and attribute arguments.

```php
interface Logger
{
    public function log(string $message): void;
}

class NullLogger implements Logger
{
    public function log(string $message): void {}
}

class EchoLogger implements Logger
{
    public function log(string $message): void
    {
        echo $message, "\n";
    }
}

class Service
{
    public function __construct(private Logger $logger = new NullLogger()) {}

    public function run(): void
    {
        $this->logger->log('running');
    }
}

(new Service())->run();
(new Service(new EchoLogger()))->run();
```

Output:

```text
running
```

- Still not allowed in property defaults or class constants.

<a id="intersection-types"></a>

### Pure intersection types

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#intersection-types)</sub>

Require a value that implements several interfaces at once: `Countable&Traversable`.

```php
function describe(Countable&Traversable $items): string
{
    $values = [];
    foreach ($items as $item) {
        $values[] = $item;
    }
    return count($items) . ': ' . implode(',', $values);
}

echo describe(new ArrayObject([1, 2, 3]));
```

Output:

```text
3: 1,2,3
```

- Only class and interface names are allowed. Mixing with `|` needs DNF types (PHP 8.2).

<a id="never-return-type"></a>

### never return type

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#never-return-type)</sub>

Marks a function that always throws or exits, so tools know the code after it is unreachable.

```php
function redirect(string $url): never
{
    echo "Redirecting to $url";
    exit;
}

redirect('/login');
echo 'never printed';
```

Output:

```text
Redirecting to /login
```

- If a `never` function returns, even implicitly, PHP throws a `TypeError`.

<a id="final-class-constants"></a>

### final class constants

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#final-class-constants)</sub>

Stop child classes from overriding a constant. Interface constants became overridable unless final.

```php
class Base
{
    final public const VERSION = '1.0';
}

// class Child extends Base { public const VERSION = '2.0'; }
// Fatal error: Child::VERSION cannot override final constant Base::VERSION

echo Base::VERSION;
```

Output:

```text
1.0
```

<a id="fibers"></a>

### Fibers

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#fibers)</sub>

Pause a function mid-way with `Fiber::suspend()` and resume it later. The building block for async libraries.

```php
$fiber = new Fiber(function (string $start): string {
    $received = Fiber::suspend("$start -> suspended");
    return "resumed with $received";
});

echo $fiber->start('started'), "\n";
$fiber->resume('data');
echo $fiber->getReturn();
```

Output:

```text
started -> suspended
resumed with data
```

- Fibers are cooperative, not parallel: only one runs at a time, in the same thread.
- You will rarely use them directly. Libraries such as Revolt, AMPHP and ReactPHP build on them.

<a id="array-unpacking-string-keys"></a>

### Array unpacking with string keys

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-unpacking-string-keys)</sub>

The spread operator now works on arrays with string keys; later keys win, like `array_merge()`.

```php
$defaults = ['color' => 'red', 'size' => 'M'];
$custom = ['size' => 'L'];

print_r([...$defaults, ...$custom, 'qty' => 2]);
```

Output:

```text
Array
(
    [color] => red
    [size] => L
    [qty] => 2
)
```

<a id="array-is-list"></a>

### array\_is\_list()

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-is-list)</sub>

True when the keys are exactly 0, 1, 2, ... in order, which is what `json_encode()` turns into a JSON array.

```php
var_dump(array_is_list(['a', 'b', 'c']));
var_dump(array_is_list([1 => 'a', 2 => 'b']));
var_dump(array_is_list(['x' => 1]));
var_dump(array_is_list([]));
```

Output:

```text
bool(true)
bool(false)
bool(false)
bool(true)
```

<a id="explicit-octal"></a>

### Explicit octal notation 0o

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#explicit-octal)</sub>

Write octal numbers with a clear `0o` prefix, like `0x` for hex and `0b` for binary.

```php
var_dump(0o755 === 0755);
echo 0o755, "\n";
echo octdec('755');
```

Output:

```text
bool(true)
493
493
```

<a id="return-type-will-change"></a>

### #\[\\ReturnTypeWillChange\]

<sub>PHP 8.1+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#return-type-will-change)</sub>

Internal methods gained tentative return types. Add the type, or this attribute, to silence the deprecation.

```php
class Collection implements Countable
{
    #[\ReturnTypeWillChange]
    public function count()
    {
        return 0;
    }
}

echo count(new Collection());
```

Output:

```text
0
```

- Without a return type or the attribute, PHP 8.1 prints "Deprecated: Return type of Collection::count() should either be compatible with Countable::count(): int, ...".
- Best fix when you only support PHP 8.1+: declare `public function count(): int`.

## PHP 8.2

Released December 2022: readonly classes, DNF types, the Random extension.

<a id="readonly-classes"></a>

### readonly classes

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#readonly-classes)</sub>

Mark the class `readonly` and every declared property becomes readonly; dynamic properties are forbidden.

```php
readonly class Coordinates
{
    public function __construct(
        public float $lat,
        public float $lng,
    ) {}
}

$here = new Coordinates(31.5204, 74.3587);
echo "$here->lat, $here->lng\n";

try {
    $here->lat = 0.0;
} catch (Error $e) {
    echo $e->getMessage();
}
```

Output:

```text
31.5204, 74.3587
Cannot modify readonly property Coordinates::$lat
```

- All properties must be typed, and static properties are not allowed.
- In 8.2 a readonly class can only be extended by another readonly class (and vice versa).

<a id="dnf-types"></a>

### DNF types

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#dnf-types)</sub>

Combine union and intersection types: `(A&B)|null`. Intersections must be grouped in parentheses.

```php
interface HasId
{
    public function id(): int;
}

interface HasSlug
{
    public function slug(): string;
}

class Page implements HasId, HasSlug
{
    public function id(): int { return 7; }
    public function slug(): string { return 'about'; }
}

function routeKey((HasId&HasSlug)|string|null $item): string
{
    return match (true) {
        $item === null => 'none',
        is_string($item) => $item,
        default => $item->id() . '-' . $item->slug(),
    };
}

echo routeKey(new Page()), ' ', routeKey('home'), ' ', routeKey(null);
```

Output:

```text
7-about home none
```

- DNF means Disjunctive Normal Form: an OR of ANDs. `A&(B|C)` is not allowed; write `(A&B)|(A&C)`.

<a id="null-false-true-types"></a>

### null, false and true as standalone types

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#null-false-true-types)</sub>

`null` and `false` can be used on their own, and `true` is a new type.

```php
function alwaysFalse(): false { return false; }
function alwaysTrue(): true { return true; }
function nothing(): null { return null; }

var_dump(alwaysFalse(), alwaysTrue(), nothing());
```

Output:

```text
bool(false)
bool(true)
NULL
```

- `true|false` is not allowed: write `bool`. `false` was usable only inside unions before 8.2.

<a id="constants-in-traits"></a>

### Constants in traits

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#constants-in-traits)</sub>

Traits can declare constants, accessed through the class that uses the trait.

```php
trait HasVersion
{
    public const VERSION = '2.1';

    public function version(): string
    {
        return self::VERSION;
    }
}

class Api
{
    use HasVersion;
}

echo Api::VERSION, ' ', (new Api())->version();
```

Output:

```text
2.1 2.1
```

- Reading `HasVersion::VERSION` directly on the trait is an error.

<a id="dynamic-properties-deprecated"></a>

### Dynamic properties are deprecated

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#dynamic-properties-deprecated)</sub>

Writing to an undeclared property raises a deprecation. Declare it, or opt in with `#[\AllowDynamicProperties]`.

```php
#[AllowDynamicProperties]
class Legacy {}

class Strict {}

$legacy = new Legacy();
$legacy->anything = 'fine';
echo $legacy->anything, "\n";

set_error_handler(function (int $level, string $message): bool {
    echo $message;
    return true;
});

$strict = new Strict();
$strict->oops = 1;
```

Output:

```text
fine
Creation of dynamic property Strict::$oops is deprecated
```

- `stdClass` and classes with `__get()`/`__set()` are not affected.
- Readonly classes never allow dynamic properties, attribute or not.

<a id="random-extension"></a>

### Random\\Randomizer

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#random-extension)</sub>

An object-oriented random API with swappable engines. Seed an engine for reproducible results.

```php
// Seeded engine: the same output on every run (tests, fixtures).
$seeded = new Random\Randomizer(new Random\Engine\Mt19937(42));
echo $seeded->getInt(1, 100), "\n";
echo $seeded->shuffleBytes('abcdef'), "\n";

// Default engine is cryptographically secure.
$secure = new Random\Randomizer();
echo strlen($secure->getBytes(16)), "\n";
echo count($secure->shuffleArray([1, 2, 3]));
```

Output:

```text
43
deacbf
16
3
```

- Engines: `Secure` (default, uses the OS CSPRNG), `Mt19937`, `PcgOneseq128XslRr64`, `Xoshiro256StarStar`.
- Methods include `getInt()`, `nextInt()`, `getBytes()`, `shuffleArray()`, `shuffleBytes()` and `pickArrayKeys()`. `getFloat()` and `nextFloat()` arrived in 8.3.

<a id="sensitive-parameter"></a>

### #\[\\SensitiveParameter\]

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#sensitive-parameter)</sub>

Hide secrets from stack traces: the argument is replaced with a `SensitiveParameterValue` object.

```php
function login(string $user, #[\SensitiveParameter] string $password): void
{
    throw new RuntimeException('Login failed');
}

try {
    login('asim', 'hunter2');
} catch (RuntimeException $e) {
    $args = $e->getTrace()[0]['args'];
    echo $args[0], ' / ', get_class($args[1]);
}
```

Output:

```text
asim / SensitiveParameterValue
```

- Arguments only appear in traces when `zend.exception_ignore_args` is Off (production php.ini turns it On).

<a id="enum-properties-in-constants"></a>

### Enum properties in constant expressions

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#enum-properties-in-constants)</sub>

Use `->value` and `->name` of enum cases in class constants and other constant expressions.

```php
enum Status: string
{
    case Active = 'active';
}

class Config
{
    const DEFAULT_STATUS = Status::Active->value;
}

echo Config::DEFAULT_STATUS;
```

Output:

```text
active
```

<a id="dollar-brace-interpolation-deprecated"></a>

### "${var}" interpolation is deprecated

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#dollar-brace-interpolation-deprecated)</sub>

Use `"$var"` or `"{$var}"` in strings. The `"${var}"` and `"${expr}"` forms raise a deprecation.

```php
$name = 'PHP';
$user = ['name' => 'Asim'];

echo "Hello $name\n";
echo "Hello {$name}\n";
echo "Hello {$user['name']}";
// "Hello ${name}" is deprecated since 8.2
```

Output:

```text
Hello PHP
Hello PHP
Hello Asim
```

<a id="str-split-empty"></a>

### str\_split("") returns an empty array

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#str-split-empty)</sub>

Before 8.2 it returned `[""]`. Check code that counts the parts.

```php
var_dump(str_split(''));
print_r(str_split('abcde', 2));
```

Output:

```text
array(0) {
}
Array
(
    [0] => ab
    [1] => cd
    [2] => e
)
```

- Also in 8.2: `strtolower()`, `strtoupper()` and friends are no longer locale-sensitive. Use `mb_strtolower()` for non-ASCII text.

<a id="ini-parse-quantity"></a>

### ini\_parse\_quantity()

<sub>PHP 8.2+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#ini-parse-quantity)</sub>

Convert shorthand sizes such as `256M` or `1G` from php.ini into bytes.

```php
echo ini_parse_quantity('256M'), "\n";
echo ini_parse_quantity('1G'), "\n";
echo ini_parse_quantity('512K');
```

Output:

```text
268435456
1073741824
524288
```

## PHP 8.3

Released November 2023: typed class constants, `#[\Override]`, `json_validate()`.

<a id="typed-class-constants"></a>

### Typed class constants

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#typed-class-constants)</sub>

Declare a type on class, interface, trait and enum constants. Overrides must keep a compatible type.

```php
interface HasTable
{
    const string TABLE = 'items';
}

class Order implements HasTable
{
    const string TABLE = 'orders';
    const int PER_PAGE = 25;
}

echo Order::TABLE, ' ', Order::PER_PAGE;
```

Output:

```text
orders 25
```

- A value that does not match the type is a fatal error, e.g. `const int LIMIT = 'ten';`.

<a id="dynamic-class-constant-fetch"></a>

### Dynamic class constant fetch

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#dynamic-class-constant-fetch)</sub>

Read a class constant or enum case whose name is in a variable: `Foo::{$name}`.

```php
class Plan
{
    const FREE = 0;
    const PRO = 49;
}

enum Tier
{
    case Gold;
}

$name = 'PRO';
echo Plan::{$name}, "\n";
var_dump(Tier::{'Gold'});
```

Output:

```text
49
enum(Tier::Gold)
```

- Replaces `constant(Plan::class . '::' . $name)`.

<a id="override-attribute"></a>

### #\[\\Override\]

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#override-attribute)</sub>

Declare that a method overrides a parent or interface method. PHP fails at compile time if it does not.

```php
class Repository
{
    public function find(int $id): ?array
    {
        return null;
    }
}

class UserRepository extends Repository
{
    #[\Override]
    public function find(int $id): ?array
    {
        return ['id' => $id];
    }
}

print_r((new UserRepository())->find(5));
```

Output:

```text
Array
(
    [id] => 5
)
```

- If the parent method is renamed or removed you get: "Fatal error: UserRepository::find() has #\[\\Override\] attribute, but no matching parent method exists".
- Protects against silent typos such as overriding `setUp()` as `setup()` in a test case.

<a id="json-validate"></a>

### json\_validate()

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#json-validate)</sub>

Check that a string is valid JSON without building the decoded array or object.

```php
var_dump(json_validate('{"name": "Asim", "tags": ["php"]}'));
var_dump(json_validate('{name: "Asim"}'));
echo json_last_error_msg();
```

Output:

```text
bool(true)
bool(false)
Syntax error
```

- Uses less memory than `json_decode()` for large payloads. Decode only when you need the data.

<a id="readonly-clone"></a>

### Reinitialize readonly properties in \_\_clone()

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#readonly-clone)</sub>

Readonly properties may be modified once inside `__clone()`, which makes deep copies possible.

```php
final class Invoice
{
    public function __construct(
        public readonly string $number,
        public readonly DateTime $issuedAt,
    ) {}

    public function __clone()
    {
        $this->issuedAt = clone $this->issuedAt;
    }
}

$original = new Invoice('INV-1', new DateTime('2026-01-01'));
$copy = clone $original;
$copy->issuedAt->modify('+1 day');

echo $original->issuedAt->format('Y-m-d'), ' ', $copy->issuedAt->format('Y-m-d');
```

Output:

```text
2026-01-01 2026-01-02
```

- Without the deep clone both objects would share the same mutable `DateTime` instance.

<a id="anonymous-readonly-classes"></a>

### Anonymous readonly classes

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#anonymous-readonly-classes)</sub>

Anonymous classes can be marked `readonly` too.

```php
$point = new readonly class(3, 4) {
    public function __construct(public int $x, public int $y) {}
};

echo $point->x + $point->y;
```

Output:

```text
7
```

<a id="str-increment-decrement"></a>

### str\_increment() and str\_decrement()

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#str-increment-decrement)</sub>

Explicit functions for the Perl-style alphanumeric increment that `$str++` does.

```php
echo str_increment('a9'), ' ', str_increment('Az'), ' ', str_increment('zz'), "\n";
echo str_decrement('b0'), ' ', str_decrement('Ba');
```

Output:

```text
b0 Ba aaa
a9 Az
```

- Both throw `ValueError` on an empty or non-alphanumeric string. `str_decrement('a')` also throws, because there is nothing before it.

<a id="mb-str-pad"></a>

### mb\_str\_pad()

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#mb-str-pad)</sub>

Pad by characters instead of bytes, so accented and non-Latin text lines up.

```php
echo mb_str_pad('Café', 8, '*', STR_PAD_BOTH), "|\n";
echo str_pad('Café', 8, '*', STR_PAD_BOTH), "|";
```

Output:

```text
**Café**|
*Café**|
```

- `str_pad()` counts "é" as two bytes, so it adds one character less padding.

<a id="randomizer-additions"></a>

### Randomizer::getBytesFromString() and getFloat()

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#randomizer-additions)</sub>

Random strings from your own alphabet, and random floats in a range.

```php
$rng = new Random\Randomizer();

$code = $rng->getBytesFromString('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);
echo strlen($code), "\n";

$float = $rng->getFloat(0, 1);
var_dump($float >= 0 && $float < 1);
```

Output:

```text
8
bool(true)
```

- `getBytesFromString()` works on bytes, so keep the alphabet ASCII.
- `getFloat()` excludes the upper bound by default; pass a `Random\IntervalBoundary` case to change that.

<a id="static-variable-initializers"></a>

### Any expression in static variable initializers

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#static-variable-initializers)</sub>

Static variables can be initialized with function calls and other non-constant expressions.

```php
function counter(): int
{
    static $count = strlen('abc');
    return ++$count;
}

echo counter(), ' ', counter();
```

Output:

```text
4 5
```

- The initializer runs once, on the first call.

<a id="negative-array-index"></a>

### Next key after a negative index

<sub>PHP 8.3+ · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#negative-array-index)</sub>

Appending after a negative key now continues from it (`-5` then `-4`) instead of jumping to `0`.

```php
$list = [];
$list[-5] = 'a';
$list[] = 'b';

print_r($list);
```

Output:

```text
Array
(
    [-5] => a
    [-4] => b
)
```

## PHP 8.4

Released November 2024: property hooks, asymmetric visibility, `array_find()`. Needs PHP 8.4, not run by the test suite.

<a id="property-hooks"></a>

### Property hooks: get and set

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#property-hooks)</sub>

Attach `get` and `set` logic directly to a property. No more boilerplate getters and setters.

```php
class User
{
    public function __construct(
        public string $first,
        public string $last,
    ) {}

    // Virtual property: computed on every read, nothing is stored.
    public string $fullName {
        get => "{$this->first} {$this->last}";
    }

    // Backed property: the set hook normalises the value before it is stored.
    public string $email {
        set => strtolower(trim($value));
    }
}

$user = new User('Asim', 'Saleem');
$user->email = '  Hello@AsimSaleem.DEV ';

echo $user->fullName; // Asim Saleem
echo $user->email;    // hello@asimsaleem.dev
```

- Inside `set`, the incoming value is `$value` unless you name it: `set(string $value) { ... }`.
- The short `set => expr;` form stores the result of `expr` in the property.
- A property with only a `get` hook that never touches `$this->fullName` is virtual: writing to it throws an `Error`.
- Hooks cannot be used on `readonly` properties.

<a id="property-hooks-validation"></a>

### Property hooks for validation

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#property-hooks-validation)</sub>

Validate in a `set` block and assign to the backing value with `$this->property`.

```php
class Product
{
    public int $stock {
        set {
            if ($value < 0) {
                throw new ValueError('Stock cannot be negative');
            }
            $this->stock = $value;
        }
    }

    public function __construct(int $stock)
    {
        $this->stock = $stock; // runs the set hook too
    }
}

$product = new Product(10);

try {
    $product->stock = -1;
} catch (ValueError $e) {
    echo $e->getMessage(); // Stock cannot be negative
}
```

- Hooks run for every write, including writes from inside the class and from the constructor.

<a id="interface-properties"></a>

### Properties in interfaces

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#interface-properties)</sub>

Interfaces (and abstract classes) can require a readable or writable property, thanks to hooks.

```php
interface HasArea
{
    public float $area { get; }
}

class Circle implements HasArea
{
    public function __construct(public float $radius) {}

    public float $area {
        get => round(M_PI * $this->radius ** 2, 2);
    }
}

echo (new Circle(2))->area; // 12.57
```

- `{ get; }` can be satisfied by a plain public property or by a `get` hook; `{ set; }` requires it to be writable.

<a id="asymmetric-visibility"></a>

### Asymmetric visibility: public private(set)

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#asymmetric-visibility)</sub>

Readable from anywhere, writable only inside the class (or subclasses with `protected(set)`).

```php
class Order
{
    public private(set) string $status = 'pending';

    public function __construct(
        public protected(set) int $total,
    ) {}

    public function ship(): void
    {
        $this->status = 'shipped';
    }
}

$order = new Order(1500);
$order->ship();
echo $order->status, "\n"; // shipped

try {
    $order->status = 'refunded';
} catch (Error $e) {
    echo $e->getMessage(); // Cannot modify private(set) property Order::$status from global scope
}
```

- The property must be typed. The set visibility must be the same as, or narrower than, the get visibility.
- `private(set) string $status` on its own is shorthand for `public private(set)`.
- Unlike `readonly`, the class can change the value as many times as it likes.

<a id="new-without-parentheses"></a>

### new without extra parentheses

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#new-without-parentheses)</sub>

Chain a method, property or constant access straight onto `new Foo()`.

```php
class Greeter
{
    public function hello(): string
    {
        return 'Hello';
    }
}

// PHP 8.3 and older: (new Greeter())->hello()
echo new Greeter()->hello(); // Hello
```

- The constructor parentheses are required: `new Greeter->hello()` is still a syntax error.

<a id="array-find-any-all"></a>

### array\_find(), array\_find\_key(), array\_any(), array\_all()

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-find-any-all)</sub>

Find the first matching element or key, or test whether any or all elements pass a callback.

```php
$users = [
    ['name' => 'Ali', 'active' => false],
    ['name' => 'Sara', 'active' => true],
    ['name' => 'Omar', 'active' => true],
];

$isActive = fn (array $user) => $user['active'];

echo array_find($users, $isActive)['name'];  // Sara
echo array_find_key($users, $isActive);       // 1
var_dump(array_any($users, fn ($u) => !$u['active'])); // bool(true)
var_dump(array_all($users, $isActive));       // bool(false)
var_dump(array_find($users, fn ($u) => $u['name'] === 'Zoe')); // NULL
```

- The callback receives `($value, $key)`, so you can match on keys as well.
- `array_find()` returns null when nothing matches. If null is a valid element, use `array_find_key()` to tell the cases apart.
- They stop at the first decisive element, unlike `array_filter()` which walks the whole array.

<a id="deprecated-attribute"></a>

### #\[\\Deprecated\]

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#deprecated-attribute)</sub>

Mark your own functions, methods and class constants as deprecated. Calling them emits `E_USER_DEPRECATED`.

```php
class Mailer
{
    #[\Deprecated(message: 'use send() instead', since: '2.0')]
    public function sendNow(): void {}

    public function send(): void {}
}

(new Mailer())->sendNow(); // Deprecated: Method Mailer::sendNow() is deprecated since 2.0, use send() instead
```

- Reflection reports these as deprecated (`ReflectionFunctionAbstract::isDeprecated()`), the same as internal deprecations.

<a id="mb-trim-ucfirst"></a>

### mb\_trim(), mb\_ucfirst(), mb\_lcfirst()

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#mb-trim-ucfirst)</sub>

Multibyte-safe versions of `trim()`, `ucfirst()` and `lcfirst()`.

```php
echo mb_trim("\u{00A0}Hello\u{00A0}"); // "Hello": trims Unicode spaces such as no-break space
echo mb_ucfirst('élan');                // Élan
echo mb_lcfirst('Ärger');               // ärger
```

- Also `mb_ltrim()` and `mb_rtrim()`. Plain `trim()` does not remove U+00A0 by default.

<a id="implicit-nullable-deprecated"></a>

### Implicitly nullable parameters are deprecated

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#implicit-nullable-deprecated)</sub>

A `null` default no longer makes the type nullable silently. Write `?Type` (or `Type|null`).

```php
// Deprecated in 8.4: the type is not nullable, but the default is null
function findOld(string $id = null) {}

// Explicit, and works since PHP 7.1
function findNew(?string $id = null) {}
```

- Run a static analyser or PHP-CS-Fixer (`nullable_type_declaration_for_default_null_value`) to fix these in bulk.

<a id="lazy-objects"></a>

### Lazy objects

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#lazy-objects)</sub>

Create an object whose initialization is deferred until it is first used. Aimed at DI containers and ORMs.

```php
class Report
{
    public function __construct(public array $rows)
    {
        echo "Loading rows\n";
    }
}

$reflector = new ReflectionClass(Report::class);
$report = $reflector->newLazyGhost(function (Report $object) {
    $object->__construct(['a', 'b']);
});

echo "Created\n";          // the constructor has not run yet
echo count($report->rows); // prints "Loading rows", then 2
```

- `newLazyGhost()` initializes the object in place; `newLazyProxy()` returns a proxy that forwards to a real instance created by your factory.

<a id="bcmath-number"></a>

### BcMath\\Number

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#bcmath-number)</sub>

An arbitrary-precision number object with operator overloading, for money and other exact decimals.

```php
$a = new BcMath\Number('0.1');
$b = new BcMath\Number('0.2');

echo $a + $b;                // 0.3
var_dump(0.1 + 0.2 == 0.3);  // bool(false) with floats
```

- Requires the bcmath extension. Number objects are immutable; arithmetic returns a new object.

<a id="html5-dom"></a>

### Dom\\HTMLDocument (HTML5 parser)

<sub>**PHP 8.4+** (not run by the test suite) · [permalink](https://asimcreative.github.io/php-8-cheatsheet/#html5-dom)</sub>

Parse real-world HTML5 correctly and query it with CSS selectors.

```php
$doc = Dom\HTMLDocument::createFromString(
    '<main><h1 class="title">Hello</h1></main>',
    LIBXML_NOERROR,
);

echo $doc->querySelector('h1.title')->textContent; // Hello
```

- The old `DOMDocument::loadHTML()` uses an HTML 4 parser and mangles many modern documents.

## Strings

Everyday string functions, formatting and regular expressions.

<a id="sprintf-formats"></a>

### sprintf() and printf() formats

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#sprintf-formats)</sub>

Padding, precision, signs, bases and argument positions in one format string.

```php
echo sprintf('%05.1f|%-6s|%+d|%x|%b|%o', 3.14159, 'php', 5, 255, 5, 8), "\n";
echo sprintf("%'*10s|%'.-10s|", 'right', 'left'), "\n";
echo sprintf('%2$s %1$s %2$s', 'world', 'hello'), "\n";
printf('%s has %d items costing %.2f', 'Cart', 3, 1499.5);
```

Output:

```text
003.1|php   |+5|ff|101|10
*****right|left......|
hello world hello
Cart has 3 items costing 1499.50
```

- `%05.1f`: width 5, zero padded, 1 decimal. `%-6s`: left aligned in 6 columns. `%'*10s`: pad with `*`.
- `%1$s` refers to the first argument, so one value can be reused.
- `printf()` prints and returns the length; `sprintf()` returns the string; `vsprintf()` takes an array.

<a id="number-format"></a>

### number\_format()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#number-format)</sub>

Group thousands and round to a number of decimals, with custom separators.

```php
echo number_format(1234567.891), "\n";
echo number_format(1234567.891, 2), "\n";
echo number_format(1234567.891, 2, ',', '.'), "\n";
echo number_format(0.5), ' ', number_format(-0.5), ' ', number_format(-0.4);
```

Output:

```text
1,234,568
1,234,567.89
1.234.567,89
1 -1 0
```

- Rounds half away from zero, and `-0.4` formats as `0`, not `-0`.
- Returns a string, so format only for display, never before maths.
- For locale-aware output use `NumberFormatter` from the intl extension.

<a id="substr-strlen-multibyte"></a>

### strlen() vs mb\_strlen(), substr() vs mb\_substr()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#substr-strlen-multibyte)</sub>

The plain functions count bytes. Use the `mb_` versions for user text in UTF-8.

```php
$word = 'naïve';

echo strlen($word), ' ', mb_strlen($word), "\n";
echo substr($word, 0, 4), "\n";
echo mb_substr($word, 0, 4), "\n";
echo mb_substr('Hello world', -5), ' ', substr('Hello world', 0, -6);
```

Output:

```text
6 5
naï
naïv
world Hello
```

- "ï" is two bytes in UTF-8, so the first 4 bytes are only 3 characters. `substr()` can also cut a character in half and produce invalid UTF-8.
- Negative start or length counts from the end.

<a id="explode-implode"></a>

### explode() and implode()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#explode-implode)</sub>

Split a string by a delimiter, and join an array back together.

```php
$csv = 'php,laravel,mysql,vue';

print_r(explode(',', $csv, 2));
print_r(explode(',', $csv, -1));
echo implode(' | ', ['a', 'b', 'c']);
```

Output:

```text
Array
(
    [0] => php
    [1] => laravel,mysql,vue
)
Array
(
    [0] => php
    [1] => laravel
    [2] => mysql
)
a | b | c
```

- A positive limit caps the number of parts (the last one holds the rest); a negative limit drops parts from the end.
- For real CSV data use `str_getcsv()` or `fgetcsv()`, which handle quotes.

<a id="trim-family"></a>

### trim(), rtrim(), ltrim() with a character list

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#trim-family)</sub>

Strip whitespace, or any set of characters, from either end.

```php
var_dump(trim("  hello \n"));
echo rtrim('1.5000', '0'), ' ', rtrim('path/to/dir///', '/'), ' ', trim('[tag]', '[]'), "\n";
echo ltrim('0012', '0'), ' ', trim('abcHelloCBA', 'a..c');
```

Output:

```text
string(5) "hello"
1.5 path/to/dir tag
12 HelloCBA
```

- The second argument is a list of characters, not a substring. `a..c` is a range.
- Default characters: space, `\t`, `\n`, `\r`, `\0` and `\v`.

<a id="str-replace"></a>

### str\_replace() and str\_ireplace()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#str-replace)</sub>

Replace substrings; pass arrays to do several replacements at once and get a count.

```php
echo str_replace('world', 'PHP', 'Hello world'), "\n";
echo str_replace(['{name}', '{city}'], ['Asim', 'Lahore'], 'Hi {name} from {city}'), "\n";
echo str_ireplace('HELLO', 'Bye', 'hello there', $count), " ($count)";
```

Output:

```text
Hello PHP
Hi Asim from Lahore
Bye there (1)
```

- Replacements run left to right, so an earlier replacement can be replaced again. Use `strtr()` with an array to avoid that.

<a id="strtr"></a>

### strtr() for safe multi-replace

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#strtr)</sub>

Replace many substrings in one pass, longest match first, without re-replacing results.

```php
$map = ['a' => 'b', 'b' => 'a'];

echo strtr('ab', $map), "\n";
echo str_replace(array_keys($map), array_values($map), 'ab');
```

Output:

```text
ba
aa
```

<a id="case-functions"></a>

### Changing case

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#case-functions)</sub>

`strtolower()`, `strtoupper()`, `ucfirst()`, `ucwords()`, `lcfirst()` and their multibyte cousins.

```php
echo ucwords('hello world-wide web'), "\n";
echo ucwords('hello world-wide web', ' -'), "\n";
echo lcfirst('UserName'), ' ', ucfirst('élan'), "\n";
echo strtoupper('straße'), ' ', mb_strtoupper('straße');
```

Output:

```text
Hello World-wide Web
Hello World-Wide Web
userName élan
STRAßE STRASSE
```

- Since PHP 8.2 the non-`mb_` case functions only touch ASCII letters, whatever the locale.
- `mb_convert_case($s, MB_CASE_TITLE)` title-cases Unicode text.

<a id="strpos-false-gotcha"></a>

### strpos() returns 0 or false

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#strpos-false-gotcha)</sub>

Position 0 is falsy, so always compare the result with `!== false`.

```php
$haystack = 'php is fun';

var_dump(strpos($haystack, 'php'));
var_dump(strpos($haystack, 'java'));

if (strpos($haystack, 'php') !== false) {
    echo "found\n";
}
var_dump(stripos($haystack, 'FUN'), strrpos('a/b/c', '/'));
```

Output:

```text
int(0)
bool(false)
found
int(7)
int(3)
```

- For yes/no checks prefer `str_contains()` (PHP 8.0).

<a id="preg-match"></a>

### preg\_match() with named groups

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#preg-match)</sub>

Match a pattern and pull out the parts by name.

```php
$log = '2026-12-16 ERROR Payment failed';

if (preg_match('/^(?<date>\d{4}-\d{2}-\d{2}) (?<level>[A-Z]+) (?<message>.+)$/', $log, $m)) {
    echo $m['date'], ' | ', $m['level'], ' | ', $m['message'], "\n";
}

echo preg_match_all('/\d+/', 'a1 b22 c333', $all), ' ', implode(',', $all[0]);
```

Output:

```text
2026-12-16 | ERROR | Payment failed
3 1,22,333
```

- `preg_match()` returns 1, 0, or false on error; `preg_match_all()` returns the number of matches.
- Add the `u` flag (`/.../u`) when matching UTF-8 text.

<a id="preg-replace-callback"></a>

### preg\_replace() and preg\_replace\_callback()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#preg-replace-callback)</sub>

Regex replacement with backreferences, or with a function for computed replacements.

```php
echo preg_replace('/(\w+)@(\w+)\.com/', '$1 at $2', 'mail asim@example.com'), "\n";
echo preg_replace('/\s+/', ' ', "too   many \n spaces"), "\n";

echo preg_replace_callback('/\d+/', fn (array $m) => $m[0] * 2, 'a1 b2 c30');
```

Output:

```text
mail asim at example
too many spaces
a2 b4 c60
```

<a id="preg-split"></a>

### preg\_split()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#preg-split)</sub>

Split on a pattern, optionally dropping empty pieces.

```php
print_r(preg_split('/[\s,]+/', "php, laravel  mysql,vue", -1, PREG_SPLIT_NO_EMPTY));
```

Output:

```text
Array
(
    [0] => php
    [1] => laravel
    [2] => mysql
    [3] => vue
)
```

<a id="heredoc-nowdoc"></a>

### Heredoc and nowdoc

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#heredoc-nowdoc)</sub>

Multi-line strings. Heredoc interpolates variables, nowdoc (quoted label) does not.

```php
$name = 'Asim';

echo <<<TEXT
    Hello $name,
      indented line
    TEXT;
echo "\n";

echo <<<'RAW'
    No $interpolation here
    RAW;
```

Output:

```text
Hello Asim,
  indented line
No $interpolation here
```

- Since PHP 7.3 the closing marker may be indented; that indentation is removed from every line.

<a id="htmlspecialchars"></a>

### htmlspecialchars() for output escaping

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#htmlspecialchars)</sub>

Escape user input before printing it in HTML to prevent XSS.

```php
$input = '<script>alert("hi")</script> & \'quotes\'';

echo htmlspecialchars($input), "\n";
echo htmlspecialchars('Tom & Jerry', double_encode: false);
```

Output:

```text
&lt;script&gt;alert(&quot;hi&quot;)&lt;/script&gt; &amp; &#039;quotes&#039;
Tom &amp; Jerry
```

- Since PHP 8.1 the default flags are `ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML401`, so single quotes are escaped too.
- Template engines such as Blade (`{{ }}`) and Twig do this for you.

<a id="str-pad-repeat-wordwrap"></a>

### str\_pad(), str\_repeat(), wordwrap()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#str-pad-repeat-wordwrap)</sub>

Fixed-width columns, repeated characters and line wrapping.

```php
echo str_pad('42', 6, '0', STR_PAD_LEFT), '|', str_pad('id', 6), '|', str_pad('x', 5, '-', STR_PAD_BOTH), "|\n";
echo str_repeat('=', 10), "\n";
echo wordwrap('The quick brown fox sat', 10, "\n", true);
```

Output:

```text
000042|id    |--x--|
==========
The quick
brown fox
sat
```

<a id="similar-text-levenshtein"></a>

### levenshtein() and similar\_text()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#similar-text-levenshtein)</sub>

Measure how different two strings are, e.g. for "did you mean" suggestions.

```php
echo levenshtein('kitten', 'sitting'), "\n";

similar_text('World', 'Word', $percent);
echo round($percent, 1), "%\n";

$commands = ['migrate', 'make:model', 'serve'];
$typed = 'migrat';
usort($commands, fn ($a, $b) => levenshtein($typed, $a) <=> levenshtein($typed, $b));
echo "Did you mean {$commands[0]}?";
```

Output:

```text
3
88.9%
Did you mean migrate?
```

- Both are byte-based. `soundex()` and `metaphone()` compare by pronunciation (English).

<a id="random-tokens"></a>

### Secure random tokens

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#random-tokens)</sub>

Use `random_bytes()` and `random_int()` for anything security related, never `rand()` or `uniqid()`.

```php
$token = bin2hex(random_bytes(16));
echo strlen($token), "\n";

$pin = random_int(100000, 999999);
var_dump($pin >= 100000 && $pin <= 999999);
```

Output:

```text
32
bool(true)
```

- `bin2hex()` doubles the length: 16 random bytes become 32 hex characters.

<a id="password-hash"></a>

### password\_hash() and password\_verify()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#password-hash)</sub>

Hash passwords with a salted, slow algorithm and check them later.

```php
$hash = password_hash('s3cret!', PASSWORD_DEFAULT);

var_dump(password_verify('s3cret!', $hash));
var_dump(password_verify('wrong', $hash));
var_dump(password_needs_rehash($hash, PASSWORD_DEFAULT));
echo substr($hash, 0, 4);
```

Output:

```text
bool(true)
bool(false)
bool(false)
$2y$
```

- `PASSWORD_DEFAULT` is bcrypt today (`$2y$` prefix). Store hashes in a column of at least 255 characters so a future default fits.
- Since PHP 8.4 the default bcrypt cost is 12 (it was 10).
- Never use `md5()` or `sha1()` for passwords.

## Arrays

Mapping, filtering, sorting, destructuring and generators.

<a id="array-map"></a>

### array\_map()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-map)</sub>

Transform every element. With several arrays, the callback gets one element from each.

```php
$prices = ['tea' => 100, 'coffee' => 250];

print_r(array_map(fn ($p) => $p * 1.1, $prices));
print_r(array_map(fn ($a, $b) => "$a-$b", [1, 2], ['x', 'y']));
print_r(array_map(null, [1, 2], ['a', 'b']));
```

Output:

```text
Array
(
    [tea] => 110
    [coffee] => 275
)
Array
(
    [0] => 1-x
    [1] => 2-y
)
Array
(
    [0] => Array
        (
            [0] => 1
            [1] => a
        )

    [1] => Array
        (
            [0] => 2
            [1] => b
        )

)
```

- With one array, string keys are preserved. With several arrays, the result is re-indexed.
- Passing `null` as the callback zips the arrays together.

<a id="array-filter"></a>

### array\_filter()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-filter)</sub>

Keep the elements a callback approves. Without a callback it drops falsy values.

```php
$values = [0, 1, 2, '', null, 'a', false, []];
print_r(array_filter($values));

$ages = ['ali' => 17, 'sara' => 22, 'omar' => 30];
print_r(array_filter($ages, fn ($age) => $age >= 18));
print_r(array_filter($ages, fn ($name) => $name !== 'omar', ARRAY_FILTER_USE_KEY));
print_r(array_values(array_filter([5, 6, 7, 8], fn ($n) => $n % 2 === 0)));
```

Output:

```text
Array
(
    [1] => 1
    [2] => 2
    [5] => a
)
Array
(
    [sara] => 22
    [omar] => 30
)
Array
(
    [ali] => 17
    [sara] => 22
)
Array
(
    [0] => 6
    [1] => 8
)
```

- Keys are preserved, which leaves gaps. Wrap in `array_values()` to get a list again.
- `ARRAY_FILTER_USE_BOTH` passes `($value, $key)` to the callback.
- The string `"0"` is falsy too, so the no-callback form removes it.

<a id="array-reduce"></a>

### array\_reduce()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-reduce)</sub>

Fold an array into a single value such as a total or a lookup table.

```php
$cart = [
    ['name' => 'Pen', 'qty' => 3, 'price' => 20],
    ['name' => 'Book', 'qty' => 1, 'price' => 450],
];

echo array_reduce($cart, fn ($sum, $item) => $sum + $item['qty'] * $item['price'], 0), "\n";
echo array_sum(array_column($cart, 'qty'));
```

Output:

```text
510
4
```

- Always pass the initial value (third argument); otherwise the carry starts as null.

<a id="array-column"></a>

### array\_column()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-column)</sub>

Pluck one field from a list of rows, optionally keyed by another field.

```php
$users = [
    ['id' => 7, 'name' => 'Ali', 'city' => 'Lahore'],
    ['id' => 9, 'name' => 'Sara', 'city' => 'Karachi'],
];

print_r(array_column($users, 'name'));
print_r(array_column($users, 'name', 'id'));
print_r(array_column($users, null, 'id')[9]);
```

Output:

```text
Array
(
    [0] => Ali
    [1] => Sara
)
Array
(
    [7] => Ali
    [9] => Sara
)
Array
(
    [id] => 9
    [name] => Sara
    [city] => Karachi
)
```

- Works on arrays of objects too, reading public properties.

<a id="array-key-first-last"></a>

### array\_key\_first(), array\_key\_last()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-key-first-last)</sub>

Get the first or last key without moving the internal pointer.

```php
$scores = ['ali' => 70, 'sara' => 95, 'omar' => 88];

echo array_key_first($scores), ' ', array_key_last($scores), "\n";
echo $scores[array_key_last($scores)], "\n";
var_dump(array_key_first([]));
```

Output:

```text
ali omar
88
NULL
```

- Available since PHP 7.3. Both return null for an empty array.
- Avoid `reset()`/`end()` for this: they move the pointer and need a variable.

<a id="in-array-strict"></a>

### in\_array() and array\_search() in strict mode

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#in-array-strict)</sub>

Pass `true` as the third argument to compare with `===`.

```php
$ids = ['1', '2', '3'];

var_dump(in_array(1, $ids));
var_dump(in_array(1, $ids, true));
var_dump(array_search('2', $ids, true));
var_dump(array_search('9', $ids, true));
```

Output:

```text
bool(true)
bool(false)
int(1)
bool(false)
```

- `array_search()` returns the key, which can be `0`. Compare with `!== false`.
- For many lookups, flip the array and use `isset($flipped[$value])`, which is much faster.

<a id="isset-vs-array-key-exists"></a>

### isset() vs array\_key\_exists()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#isset-vs-array-key-exists)</sub>

`isset()` is false for keys that exist with a null value; `array_key_exists()` is not.

```php
$data = ['name' => 'Asim', 'phone' => null];

var_dump(isset($data['phone']));
var_dump(array_key_exists('phone', $data));
var_dump($data['email'] ?? 'n/a');
```

Output:

```text
bool(false)
bool(true)
string(3) "n/a"
```

<a id="sorting"></a>

### sort(), asort(), ksort() and friends

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#sorting)</sub>

Pick the function by whether you sort values or keys, and whether keys must be kept.

```php
$prices = ['tea' => 100, 'coffee' => 250, 'water' => 50];

$copy = $prices; sort($copy);   print_r($copy);  // values, keys reset
$copy = $prices; asort($copy);  print_r($copy);  // values, keys kept
$copy = $prices; ksort($copy);  print_r($copy);  // by key
$copy = $prices; arsort($copy); echo implode(',', array_keys($copy)), "\n";

$files = ['img12.png', 'img10.png', 'img2.png'];
natsort($files);
echo implode(',', $files);
```

Output:

```text
Array
(
    [0] => 50
    [1] => 100
    [2] => 250
)
Array
(
    [water] => 50
    [tea] => 100
    [coffee] => 250
)
Array
(
    [coffee] => 250
    [tea] => 100
    [water] => 50
)
coffee,tea,water
img2.png,img10.png,img12.png
```

- `r` = reverse, `a` = keep keys (associative), `k` = by key, `u` = user callback (`usort`, `uasort`, `uksort`).
- All sort functions work in place and return `true`.

<a id="usort-spaceship"></a>

### usort() with \<=\> and multiple fields

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#usort-spaceship)</sub>

Compare arrays with the spaceship operator to sort by several fields at once.

```php
$people = [
    ['name' => 'Sara', 'age' => 30],
    ['name' => 'Ali', 'age' => 30],
    ['name' => 'Omar', 'age' => 25],
];

// Age descending, then name ascending.
usort($people, fn ($a, $b) => [$b['age'], $a['name']] <=> [$a['age'], $b['name']]);

foreach ($people as $p) {
    echo "{$p['name']} {$p['age']}\n";
}
```

Output:

```text
Ali 30
Sara 30
Omar 25
```

- `<=>` returns -1, 0 or 1. Arrays are compared element by element.

<a id="array-slice-splice"></a>

### array\_slice() and array\_splice()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-slice-splice)</sub>

`array_slice()` copies a section; `array_splice()` removes or replaces a section in place.

```php
$letters = ['a', 'b', 'c', 'd', 'e'];

print_r(array_slice($letters, 1, 2));
print_r(array_slice($letters, -2));

$removed = array_splice($letters, 1, 2, ['X']);
echo implode(',', $removed), ' | ', implode(',', $letters);
```

Output:

```text
Array
(
    [0] => b
    [1] => c
)
Array
(
    [0] => d
    [1] => e
)
b,c | a,X,d,e
```

- `array_slice()` re-indexes numeric keys unless the fourth argument `preserve_keys` is `true`.

<a id="array-merge-vs-plus"></a>

### array\_merge() vs the + operator

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-merge-vs-plus)</sub>

`array_merge()` re-indexes numeric keys and lets later string keys win; `+` keeps the left side.

```php
$a = ['x' => 1, 0 => 'a'];
$b = ['x' => 2, 0 => 'b'];

print_r(array_merge($a, $b));
print_r($a + $b);
print_r([...$a, ...$b]);
```

Output:

```text
Array
(
    [x] => 2
    [0] => a
    [1] => b
)
Array
(
    [x] => 1
    [0] => a
)
Array
(
    [x] => 2
    [0] => a
    [1] => b
)
```

- Use `+` for "defaults": `$options + $defaults` keeps user options and fills in missing keys.
- `array_replace()` overwrites by key without re-indexing.

<a id="array-unique-count-values"></a>

### array\_unique(), array\_count\_values(), array\_flip()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-unique-count-values)</sub>

Remove duplicates, count occurrences and swap keys with values.

```php
$tags = ['php', 'mysql', 'php', 'vue', 'mysql', 'php'];

echo implode(',', array_unique($tags)), "\n";
print_r(array_count_values($tags));
print_r(array_flip(['a', 'b']));
```

Output:

```text
php,mysql,vue
Array
(
    [php] => 3
    [mysql] => 2
    [vue] => 1
)
Array
(
    [a] => 0
    [b] => 1
)
```

- `array_unique()` keeps the first key of each value, so wrap it in `array_values()` if you need a list.

<a id="array-chunk-fill-range"></a>

### array\_chunk(), array\_fill\_keys(), range()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-chunk-fill-range)</sub>

Batch an array, build arrays with default values and generate sequences.

```php
echo json_encode(array_chunk([1, 2, 3, 4, 5], 2)), "\n";
echo json_encode(array_fill_keys(['a', 'b'], 0)), "\n";
echo json_encode(range(0, 10, 5)), ' ', json_encode(range('a', 'e')), "\n";
echo json_encode(array_combine(['id', 'name'], [7, 'Ali']));
```

Output:

```text
[[1,2],[3,4],[5]]
{"a":0,"b":0}
[0,5,10] ["a","b","c","d","e"]
{"id":7,"name":"Ali"}
```

<a id="array-diff-intersect"></a>

### array\_diff() and array\_intersect()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-diff-intersect)</sub>

Values in one array but not another, or in both. `_key` variants compare keys.

```php
$old = ['php', 'mysql', 'jquery'];
$new = ['php', 'mysql', 'vue'];

echo implode(',', array_diff($old, $new)), ' removed, ';
echo implode(',', array_diff($new, $old)), " added\n";
echo implode(',', array_intersect($old, $new)), "\n";

$input = ['name' => 'Ali', 'role' => 'admin', 'email' => 'a@b.c'];
print_r(array_intersect_key($input, array_flip(['name', 'email'])));
```

Output:

```text
jquery removed, vue added
php,mysql
Array
(
    [name] => Ali
    [email] => a@b.c
)
```

- `array_intersect_key()` with `array_flip()` is a quick "only these keys" whitelist.

<a id="destructuring"></a>

### Array destructuring

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#destructuring)</sub>

Unpack arrays into variables, by position or by key, including nested and in `foreach`.

```php
[$first, , $third] = [1, 2, 3];
echo "$first $third\n";

['name' => $name, 'city' => $city] = ['name' => 'Sara', 'city' => 'Lahore'];
echo "$name from $city\n";

$a = 1; $b = 2;
[$a, $b] = [$b, $a];
echo "$a $b\n";

foreach ([[1, 'one'], [2, 'two']] as [$number, $word]) {
    echo "$number=$word ";
}
```

Output:

```text
1 3
Sara from Lahore
2 1
1=one 2=two
```

- `list()` is the older spelling of `[...] =`.
- A missing key gives a "Undefined array key" warning and null.

<a id="spread-operator"></a>

### Spread ... in calls and arrays

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#spread-operator)</sub>

Expand an array into arguments or into another array; collect extra arguments with a variadic.

```php
function sum(int ...$numbers): int
{
    return array_sum($numbers);
}

$nums = [1, 2, 3];
echo sum(...$nums), ' ', sum(), "\n";
echo json_encode([0, ...$nums, 4]), "\n";

$args = ['length' => 3, 'string' => '7', 'pad_string' => '0', 'pad_type' => STR_PAD_LEFT];
echo str_pad(...$args);
```

Output:

```text
6 0
[0,1,2,3,4]
007
```

- Spreading an array with string keys passes them as named arguments (PHP 8.1+).

<a id="compact-extract"></a>

### compact()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#compact-extract)</sub>

Build an array from variable names, common when passing data to views.

```php
$title = 'Home';
$user = 'Asim';

print_r(compact('title', 'user'));
```

Output:

```text
Array
(
    [title] => Home
    [user] => Asim
)
```

- The reverse, `extract()`, creates variables from keys. Avoid it on user input: it can overwrite existing variables.

<a id="generators"></a>

### Generators with yield

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#generators)</sub>

Produce values lazily, one at a time, to process big data with little memory.

```php
function lines(): Generator
{
    foreach (['first', 'second', 'third'] as $number => $line) {
        yield $number + 1 => $line;
    }
    return 'done';
}

$gen = lines();
foreach ($gen as $lineNo => $line) {
    echo "$lineNo: $line\n";
}
echo $gen->getReturn(), "\n";

function evens(): Generator
{
    yield 2;
    yield from [4, 6];
}
echo implode(',', iterator_to_array(evens(), false));
```

Output:

```text
1: first
2: second
3: third
done
2,4,6
```

- A generator runs only as far as needed, so reading a 2 GB file line by line keeps memory flat.
- `iterator_to_array($gen, false)` ignores keys, which matters with `yield from` because keys repeat.

## OOP

Classes, interfaces, traits, static binding, magic methods and closures.

<a id="interfaces-abstract"></a>

### Interfaces vs abstract classes

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#interfaces-abstract)</sub>

An interface is a contract with no state; an abstract class can share code and properties.

```php
interface Shape
{
    public function area(): float;
}

abstract class Base implements Shape
{
    public function describe(): string
    {
        return static::class . ' with area ' . round($this->area(), 2);
    }
}

final class Square extends Base
{
    public function __construct(private float $side) {}

    public function area(): float
    {
        return $this->side ** 2;
    }
}

echo (new Square(3))->describe();
```

Output:

```text
Square with area 9
```

- A class can implement many interfaces but extend only one class.
- Abstract classes cannot be instantiated.

<a id="traits"></a>

### Traits and conflict resolution

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#traits)</sub>

Reuse methods across unrelated classes. Resolve name clashes with `insteadof` and `as`.

```php
trait Hello
{
    public function greet(): string { return 'Hello'; }
}

trait Salam
{
    public function greet(): string { return 'Salam'; }
}

class Greeter
{
    use Hello, Salam {
        Salam::greet insteadof Hello;
        Hello::greet as protected english;
    }

    public function both(): string
    {
        return $this->greet() . ' / ' . $this->english();
    }
}

echo (new Greeter())->both();
```

Output:

```text
Salam / Hello
```

- Traits can have abstract methods, static methods, properties and (since 8.2) constants.

<a id="late-static-binding"></a>

### self vs static (late static binding)

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#late-static-binding)</sub>

`self` means the class where the code is written; `static` means the class that was actually called.

```php
class Model
{
    public static function create(): static
    {
        return new static();
    }

    public static function selfName(): string { return self::class; }
    public static function staticName(): string { return static::class; }
}

class User extends Model {}

echo get_class(User::create()), "\n";
echo User::selfName(), ' ', User::staticName();
```

Output:

```text
User
Model User
```

<a id="magic-methods"></a>

### Magic methods: \_\_get, \_\_set, \_\_isset, \_\_call, \_\_callStatic

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#magic-methods)</sub>

Intercept access to missing properties and methods.

```php
class Config
{
    private array $items = ['debug' => true];

    public function __get(string $key): mixed { return $this->items[$key] ?? null; }
    public function __set(string $key, mixed $value): void { $this->items[$key] = $value; }
    public function __isset(string $key): bool { return isset($this->items[$key]); }

    public function __call(string $method, array $args): string
    {
        return "$method(" . implode(', ', $args) . ')';
    }

    public static function __callStatic(string $method, array $args): string
    {
        return "static $method";
    }
}

$config = new Config();
$config->env = 'local';
var_dump($config->debug, $config->env, isset($config->missing));
echo $config->anything(1, 2), "\n", Config::build();
```

Output:

```text
bool(true)
string(5) "local"
bool(false)
anything(1, 2)
static build
```

- They only run for inaccessible members. Magic is slower and invisible to IDEs, so document it with `@property` and `@method` docblocks.

<a id="invoke"></a>

### \_\_invoke(): callable objects

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#invoke)</sub>

An object with `__invoke()` can be called like a function and passed wherever a callable is expected.

```php
final class Multiply
{
    public function __construct(private int $by) {}

    public function __invoke(int $n): int
    {
        return $n * $this->by;
    }
}

$triple = new Multiply(3);
echo $triple(5), ' ', implode(',', array_map($triple, [1, 2, 3])), "\n";
var_dump(is_callable($triple));
```

Output:

```text
15 3,6,9
bool(true)
```

<a id="closures-scope"></a>

### Closures: use, by reference and arrow functions

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#closures-scope)</sub>

`function () use ($x)` captures by value, `use (&$x)` by reference, `fn` captures automatically by value.

```php
$count = 0;
$tax = 0.16;

$increment = function () use (&$count) { $count++; };
$increment();
$increment();

$withTax = fn (float $price) => $price * (1 + $tax);

echo $count, ' ', $withTax(100);
```

Output:

```text
2 116
```

- Arrow functions (PHP 7.4) are a single expression and cannot modify outer variables.

<a id="closure-bind"></a>

### Closure::bind() and call()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#closure-bind)</sub>

Run a closure as if it were a method of another object, with access to its private members.

```php
class Wallet
{
    private int $balance = 500;
}

$peek = fn () => $this->balance;
echo Closure::bind($peek, new Wallet(), Wallet::class)(), "\n";

echo (function () { return $this->balance * 2; })->call(new Wallet());
```

Output:

```text
500
1000
```

- Handy in tests and framework internals. In application code, prefer a public method.

<a id="anonymous-classes"></a>

### Anonymous classes

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#anonymous-classes)</sub>

One-off objects that implement an interface, great for test doubles and small adapters.

```php
interface Clock
{
    public function now(): string;
}

$fixed = new class('2026-12-16') implements Clock {
    public function __construct(private string $date) {}

    public function now(): string
    {
        return $this->date;
    }
};

echo $fixed->now(), ' ', $fixed instanceof Clock ? 'is a Clock' : '';
```

Output:

```text
2026-12-16 is a Clock
```

<a id="iterator-aggregate"></a>

### IteratorAggregate and Countable

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#iterator-aggregate)</sub>

Make your own collection usable in `foreach` and `count()` with a generator.

```php
final class TagList implements IteratorAggregate, Countable
{
    public function __construct(private array $tags) {}

    public function getIterator(): Generator
    {
        yield from $this->tags;
    }

    public function count(): int
    {
        return count($this->tags);
    }
}

$tags = new TagList(['php', 'mysql']);
foreach ($tags as $tag) {
    echo "#$tag ";
}
echo count($tags);
```

Output:

```text
#php #mysql 2
```

- `getIterator()` must return a `Traversable`; a generator is the shortest way.

<a id="array-access"></a>

### ArrayAccess

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#array-access)</sub>

Let an object be read and written with `$obj['key']` syntax.

```php
final class Bag implements ArrayAccess
{
    private array $items = [];

    public function offsetExists(mixed $offset): bool { return isset($this->items[$offset]); }
    public function offsetGet(mixed $offset): mixed { return $this->items[$offset] ?? null; }
    public function offsetSet(mixed $offset, mixed $value): void
    {
        if ($offset === null) {
            $this->items[] = $value;
        } else {
            $this->items[$offset] = $value;
        }
    }
    public function offsetUnset(mixed $offset): void { unset($this->items[$offset]); }
}

$bag = new Bag();
$bag['color'] = 'green';
$bag[] = 'appended';
var_dump($bag['color'], $bag[0], isset($bag['size']));
```

Output:

```text
string(5) "green"
string(8) "appended"
bool(false)
```

- `$bag[] = $x` calls `offsetSet()` with a null offset.

<a id="named-constructors"></a>

### Named constructors

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#named-constructors)</sub>

Static factory methods with descriptive names and a private constructor.

```php
final class Temperature
{
    private function __construct(public readonly float $celsius) {}

    public static function fromCelsius(float $c): self
    {
        return new self($c);
    }

    public static function fromFahrenheit(float $f): self
    {
        return new self(($f - 32) * 5 / 9);
    }
}

echo Temperature::fromFahrenheit(212)->celsius, ' ', Temperature::fromCelsius(21.5)->celsius;
```

Output:

```text
100 21.5
```

<a id="instanceof-class-checks"></a>

### instanceof, class\_exists() and method\_exists()

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#instanceof-class-checks)</sub>

Check types and capabilities at runtime.

```php
$date = new DateTimeImmutable();

var_dump($date instanceof DateTimeInterface);
var_dump(class_exists('DateTimeImmutable'), interface_exists('Countable'), enum_exists('Countable'));
var_dump(method_exists($date, 'format'), property_exists(Exception::class, 'message'));
echo implode(',', array_slice(class_implements($date), 0, 1));
```

Output:

```text
bool(true)
bool(true)
bool(true)
bool(false)
bool(true)
bool(true)
DateTimeInterface
```

<a id="namespaces-use"></a>

### Namespaces and use imports

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#namespaces-use)</sub>

Group code into namespaces and import classes, functions and constants with `use`.

```php
namespace App\Support;

use DateTimeImmutable as Date;
use function strtoupper as upper;
use const PHP_EOL as EOL;

final class Clock
{
    public static function year(): string
    {
        return (new Date('2026-12-16'))->format('Y');
    }
}

echo Clock::class, EOL;
echo upper('php'), ' ', Clock::year();
```

Output:

```text
App\Support\Clock
PHP 2026
```

- Unqualified functions and constants fall back to the global namespace; unqualified classes do not, so write `\Exception` or import it.
- Composer PSR-4 autoloading maps namespaces to folders, e.g. `App\` to `src/`.

## Errors and exceptions

Exceptions, the Error hierarchy, strict types and error handlers.

<a id="try-catch-finally"></a>

### try, catch, finally

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#try-catch-finally)</sub>

`finally` always runs, whether the block succeeded, threw, or returned.

```php
function load(bool $fail): string
{
    try {
        if ($fail) {
            throw new RuntimeException('disk full');
        }
        return 'loaded';
    } catch (RuntimeException $e) {
        return 'failed: ' . $e->getMessage();
    } finally {
        echo '[cleanup] ';
    }
}

echo load(false), "\n";
echo load(true);
```

Output:

```text
[cleanup] loaded
[cleanup] failed: disk full
```

- A `return` inside `finally` overrides the earlier return value or exception. Avoid it.

<a id="multi-catch"></a>

### Catching several exception types

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#multi-catch)</sub>

Handle different exceptions the same way with `|`, from most to least specific.

```php
function parse(string $json): array
{
    try {
        return json_decode($json, true, flags: JSON_THROW_ON_ERROR);
    } catch (JsonException | TypeError $e) {
        return ['error' => get_class($e)];
    } catch (Throwable $e) {
        return ['error' => 'unexpected'];
    }
}

print_r(parse('{"ok": true}'));
print_r(parse('{broken'));
```

Output:

```text
Array
(
    [ok] => 1
)
Array
(
    [error] => JsonException
)
```

- PHP uses the first matching `catch`, so put the specific types first and `Throwable` last.

<a id="custom-exceptions"></a>

### Custom exceptions with context

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#custom-exceptions)</sub>

Extend a built-in exception and add a named constructor that builds the message.

```php
final class InsufficientFunds extends DomainException
{
    public static function forAmount(int $needed, int $available): self
    {
        return new self("Need $needed, only $available available", 402);
    }
}

try {
    throw InsufficientFunds::forAmount(500, 120);
} catch (DomainException $e) {
    echo get_class($e), ' (', $e->getCode(), '): ', $e->getMessage();
}
```

Output:

```text
InsufficientFunds (402): Need 500, only 120 available
```

- SPL offers `LogicException` (bugs: `InvalidArgumentException`, `DomainException`, ...) and `RuntimeException` (runtime conditions: `UnexpectedValueException`, ...).

<a id="exception-chaining"></a>

### Exception chaining with $previous

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#exception-chaining)</sub>

Wrap a low-level exception in a domain one without losing the original cause.

```php
final class ReportFailed extends RuntimeException {}

try {
    try {
        throw new PDOException('SQLSTATE[HY000]: connection refused');
    } catch (PDOException $e) {
        throw new ReportFailed('Could not build report', previous: $e);
    }
} catch (ReportFailed $e) {
    echo $e->getMessage(), "\n";
    echo 'Caused by: ', $e->getPrevious()->getMessage();
}
```

Output:

```text
Could not build report
Caused by: SQLSTATE[HY000]: connection refused
```

<a id="throwable-hierarchy"></a>

### Throwable, Error and Exception

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#throwable-hierarchy)</sub>

Engine problems throw `Error` subclasses, application problems throw `Exception`. Both implement `Throwable`.

```text
Throwable
├── Error
│   ├── ArithmeticError
│   │   └── DivisionByZeroError
│   ├── AssertionError
│   ├── CompileError
│   │   └── ParseError
│   ├── TypeError
│   │   └── ArgumentCountError
│   ├── ValueError            (8.0)
│   ├── UnhandledMatchError   (8.0)
│   └── FiberError            (8.1)
└── Exception
    ├── ErrorException
    ├── JsonException         (7.3)
    ├── LogicException
    │   ├── BadFunctionCallException
    │   │   └── BadMethodCallException
    │   ├── DomainException
    │   ├── InvalidArgumentException
    │   ├── LengthException
    │   └── OutOfRangeException
    └── RuntimeException
        ├── OutOfBoundsException
        ├── OverflowException
        ├── PDOException
        ├── RangeException
        ├── UnderflowException
        └── UnexpectedValueException
```

- `catch (Exception $e)` does not catch `Error`. Use `catch (Throwable $e)` at the top level of workers and CLI scripts.
- You cannot implement `Throwable` directly; extend `Exception` or `Error`.

<a id="unhandled-match-error"></a>

### UnhandledMatchError and DivisionByZeroError

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#unhandled-match-error)</sub>

Two `Error` types you will meet in PHP 8 code.

```php
try {
    echo match ('cancelled') {
        'paid' => 'ok',
        'pending' => 'wait',
    };
} catch (\UnhandledMatchError $e) {
    echo $e->getMessage(), "\n";
}

try {
    echo 10 % 0;
} catch (DivisionByZeroError $e) {
    echo $e->getMessage();
}
```

Output:

```text
Unhandled match case 'cancelled'
Modulo by zero
```

- `intdiv(1, 0)`, `1 % 0` and (since 8.0) `1 / 0` all throw `DivisionByZeroError`.

<a id="strict-types"></a>

### declare(strict\_types=1)

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#strict-types)</sub>

Turn off scalar type juggling for calls made from this file: `"5"` is no longer accepted for `int`.

```php
declare(strict_types=1);

function double(int $n): int
{
    return $n * 2;
}

echo double(5), "\n";

try {
    echo double('5');
} catch (TypeError $e) {
    // The message ends with ", called in <file> on line <n>"
    echo strstr($e->getMessage(), ', called in', true);
}
```

Output:

```text
10
double(): Argument #1 ($n) must be of type int, string given
```

- Must be the very first statement in the file. It applies per file, to calls made from that file.
- An `int` is still accepted where `float` is expected.

<a id="error-handler-to-exception"></a>

### Convert warnings to exceptions

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#error-handler-to-exception)</sub>

Use `set_error_handler()` to turn warnings and notices into `ErrorException`s you can catch.

```php
set_error_handler(function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false; // respect @ and error_reporting
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

try {
    $items = [];
    echo $items['missing'];
} catch (ErrorException $e) {
    echo 'Caught: ', $e->getMessage();
}
```

Output:

```text
Caught: Undefined array key "missing"
```

- Frameworks like Laravel and Symfony install a handler like this for you.

<a id="exception-handler"></a>

### Global exception handler

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#exception-handler)</sub>

`set_exception_handler()` catches anything nobody else caught, as a last resort.

```php
set_exception_handler(function (Throwable $e): void {
    echo 'Something went wrong: ', $e->getMessage(), "\n";
});

register_shutdown_function(function (): void {
    echo 'Shutting down';
});

throw new LogicException('unhandled');
```

Output:

```text
Something went wrong: unhandled
Shutting down
```

- The script stops after the handler runs, and the exit status is 0. Call `exit(1)` in the handler if a CLI script should report failure.
-  Shutdown functions still run, which is where fatal errors can be logged via `error_get_last()`.

<a id="json-throw-on-error"></a>

### JSON\_THROW\_ON\_ERROR

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#json-throw-on-error)</sub>

Make `json_decode()` and `json_encode()` throw `JsonException` instead of returning null or false silently.

```php
var_dump(json_decode('{bad json}'));
echo json_last_error_msg(), "\n";

try {
    json_decode('{bad json}', flags: JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo 'JsonException: ', $e->getMessage();
}
```

Output:

```text
NULL
Syntax error
JsonException: Syntax error
```

- Available since PHP 7.3. Without the flag, a valid `"null"` and broken input both decode to null.

<a id="error-reporting-config"></a>

### Error display and logging settings

<sub>[permalink](https://asimcreative.github.io/php-8-cheatsheet/#error-reporting-config)</sub>

Show errors while developing, log them (never display them) in production.

```ini
; development
error_reporting = E_ALL
display_errors = On

; production
error_reporting = E_ALL
display_errors = Off
log_errors = On
error_log = /var/log/php/error.log
```

- At runtime: `ini_set('display_errors', '0')` and `error_reporting(E_ALL)`.
- Displaying errors in production leaks paths and sometimes credentials.

---

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev). Code: MIT. Content: CC BY 4.0.
