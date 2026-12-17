from typing import Dict, Any, List, Optional, Tuple

class ParseTreeNode:
    _id_counter = 0

    def __init__(self, label: str, is_terminal: bool = False, step_number: int = 0, rule: str = ''):
        ParseTreeNode._id_counter += 1
        self.id = f"node_{ParseTreeNode._id_counter}"
        self.label = label
        self.is_terminal = is_terminal
        self.step_number = step_number
        self.rule = rule
        self.children: List['ParseTreeNode'] = []

    def add_child(self, child: 'ParseTreeNode'):
        self.children.append(child)

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'name': self.label,
            'is_terminal': self.is_terminal,
            'step_number': self.step_number,
            'rule': self.rule,
            'children': [c.to_dict() for c in self.children]
        }

def reset_node_counter():
    ParseTreeNode._id_counter = 0

def format_tree_depth(node_dict: Dict[str, Any]) -> int:
    """Calculates max tree depth for reporting."""
    if not node_dict or not node_dict.get('children'):
        return 1
    return 1 + max(format_tree_depth(c) for c in node_dict['children'])

def count_tree_nodes(node_dict: Dict[str, Any]) -> Tuple[int, int, int]:
    """Counts terminals, non-terminals, and total nodes."""
    total = 1
    terminals = 1 if node_dict.get('is_terminal') else 0
    non_terminals = 0 if node_dict.get('is_terminal') else 1

    for c in node_dict.get('children', []):
        tot_c, term_c, nt_c = count_tree_nodes(c)
        total += tot_c
        terminals += term_c
        non_terminals += nt_c

    return total, terminals, non_terminals
